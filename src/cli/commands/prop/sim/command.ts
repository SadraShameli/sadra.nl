import { defineCommand } from 'citty';

import { ENGINE_TEXT, failureText } from '~/cli/commands/prop/engineText';
import {
    onSignalsTaken,
    readReplayRun,
    readTradeStreams,
    replayAccountsArgument,
    replayArguments,
    replayHeaderLines,
    replayStreamArguments,
    replayTallyLines,
    withReplay,
} from '~/cli/commands/prop/replayFlags';
import {
    bankrollArguments,
    type BankrollInputs,
    compoundStartArgument,
    describeStopRule,
    formatCurrencyWithSe,
    formatNumberWithSe,
    liveTransferHazardArgument,
    liveTransferRunLines,
    pathGranularityComparisonArgument,
    placedFundedRiskNote,
    planArguments,
    planResolver,
    pricedTriggerLines,
    printEdgePlausibilityNotes,
    readBankrollInputs,
    readCompoundStart,
    readPositiveInteger,
    type TableColumn,
    TablePrinter,
    tradingArguments,
    tradingEdgeNotes,
    TradingInputs,
    unrestatedLines,
} from '~/cli/commands/prop/shared';
import {
    printSizingPolicies,
    readRoomShares,
    roomShareArguments,
} from '~/cli/commands/prop/sizingPolicies';
import { ui } from '~/cli/ui';
import {
    formatCurrency,
    formatExactPercent,
    formatFiniteCurrency,
    formatOptionalPercent,
    formatPercent,
    formatSimulatedShare,
    formatSimulatedShareWithError,
} from '~/lib/format';
import {
    dollars,
    type Dollars,
    type Fraction0to1,
    type Plan,
    type ReplaySimInputs,
    type SimOutputs,
    simulate,
} from '~/lib/prop-calculator';
import {
    attemptEconomicsOfRun,
    bankrollAttempts,
    type BankrollLossRiskSummary,
    bankrollLossRiskSummary,
    bankrollNoPayout,
    type BankrollRisk,
    bankrollRisk,
    EconomicsReason,
    economicsReasonText,
    evalPace,
    expectancyPerTradeR,
    filledEvFormulaText,
    independentBatches,
    LOSS_RISK_DRAWS,
    LossSampleUnit,
    MAX_LOSS_TARGET_CAP,
    paidFundedPayoutStatsOf,
    requiredR,
    type RunAttemptEconomics,
} from '~/lib/prop-calculator/economics';
import {
    liveTransferContinuationNotes,
    type ReplayGroupOutputs,
    shareOfFundedText,
    shareOfTrialsText,
    simulateReplayGroup,
} from '~/lib/prop-calculator/simulator';

import { type EvalStart, evalStartArguments, readEvalStart } from './evalStart';
import {
    assertEvaluationOnly,
    evaluationAnswer,
    type EvaluationOutputs,
    evaluationRows,
    evaluationStartLines,
    jsonArgument,
    runEvaluation,
    type SummaryRow,
} from './evaluationRun';

enum HeaderPhases {
    Eval = 'eval',
    EvalAndFunded = 'eval-and-funded',
}

export interface GranularityRow {
    out: SimOutputs;
    stepsPerR: number;
}

export const GRANULARITY_TABLE_COLUMNS: readonly TableColumn[] = [
    { label: 'steps/R', width: 8 },
    { label: 'eval pass', width: 10 },
    { label: 'funded survive', width: 15 },
    { label: 'bust in eval', width: 13 },
    { label: 'bust when funded', width: 17 },
    { label: 'monthly net', width: 12 },
];

const SUMMARY_TABLE_COLUMNS: readonly TableColumn[] = [
    { align: 'left', label: '', width: 22 },
    { label: '', width: 0 },
];

export const simArguments = {
    ...planArguments,
    ...tradingArguments,
    ...pathGranularityComparisonArgument,
    ...bankrollArguments,
    ...compoundStartArgument,
    ...liveTransferHazardArgument,
    ...replayArguments,
    ...replayStreamArguments,
    ...replayAccountsArgument,
    ...roomShareArguments,
    ...evalStartArguments,
    ...jsonArgument,
};

const command = defineCommand({
    args: simArguments,
    meta: {
        description:
            'Simulate one plan end to end (--firm, --variant). The ladder applies to the evaluation only; the funded phase uses flat risk.',
        name: 'sim',
    },
    run(context) {
        let spinner: ReturnType<typeof ui.spinner> | undefined;
        try {
            const plan = planResolver.resolveOne(context.args);
            const run = readReplayRun(
                context.args,
                context.rawArgs,
                readTradeStreams(context.args, context.rawArgs),
            );
            const accounts = readPositiveInteger(
                context.args.accounts,
                'accounts',
            );
            if (run === null && accounts > 1) {
                throw new TypeError('--accounts needs --trades');
            }
            const roomShares = readRoomShares(context.args, run !== null);
            const inputs = withReplay(TradingInputs.parse(context.args), run);
            const bankroll = readBankrollInputs(context.args);
            const compoundStartDollars = readCompoundStart(
                context.args['compound-start'],
            );
            const label = simSpinnerLabel(plan.label, inputs.trials);
            const simInputs = inputs.toSimInputs(plan);
            const evalStart = readEvalStart(
                context.args,
                simInputs.plan,
                simInputs.maxEvalDays,
            );
            const isJson = context.args.json;
            if (isJson || evalStart !== null) {
                assertEvaluationOnly(
                    evalStart === null ? '--json' : '--balance',
                    context.rawArgs,
                    simInputs,
                    inputs.intradayPathStepsPerR?.length ?? 0,
                );
            }
            if (isJson) {
                const answer = evaluationAnswer(
                    simInputs,
                    runEvaluation(simInputs, evalStart),
                    evalStart,
                );
                process.stdout.write(`${JSON.stringify(answer, null, 2)}\n`);
                return;
            }
            spinner = ui.spinner(label).start();
            if (evalStart !== null) {
                const ends = runEvaluation(simInputs, evalStart);
                spinner.succeed(label);
                printEvaluation(inputs, simInputs, ends, evalStart);
                return;
            }
            const out = simulate(simInputs);
            spinner.succeed(label);

            ui.heading(plan.label);
            const [riskLine, runLine] = simHeaderLines(inputs, plan);
            ui.muted(riskLine);
            ui.muted(`${runLine}\n`);
            const pricedLines = pricedTriggerLines(simInputs);
            for (const line of [
                ...pricedLines,
                ...unrestatedLines(
                    liveTransferRunLines(
                        inputs.liveTransferHazard,
                        out,
                        liveTransferContinuationNotes(
                            plan,
                            out.liveTransferContinuation,
                        ),
                    ),
                    pricedLines,
                ),
            ]) {
                ui.muted(line);
            }
            if (run === null) {
                printEdgePlausibilityNotes(
                    tradingEdgeNotes({
                        compoundStartDollars,
                        fundedRrRatio: inputs.fundedRrRatio,
                        fundedTradesPerDay: inputs.fundedTradesPerDay,
                        rrRatio: inputs.rrRatio,
                        tradesPerDay: inputs.tradesPerDay,
                        winrate: inputs.winrate,
                    }),
                );
            } else if (simInputs.replayTally !== undefined) {
                for (const line of replayTallyLines(simInputs.replayTally)) {
                    ui.muted(line);
                }
            }

            const table = new TablePrinter(SUMMARY_TABLE_COLUMNS);
            const rows = onSignalsTaken(
                [
                    ...simSummaryRows(out),
                    ...simEconomicsRows(out, inputs, plan),
                ],
                simInputs.replayTally,
            );
            for (const row of rows) table.printRow(row);
            for (const row of simBankrollRows(out, inputs, bankroll)) {
                table.printRow(row);
            }

            if (roomShares !== null) {
                printSizingPolicies([{ out, plan, simInputs }], roomShares);
            }

            if (accounts > 1) printReplayGroup(simInputs, accounts);

            const granularityRows = granularityComparison(inputs, plan, out);
            if (granularityRows.length > 0) {
                ui.heading('intraday path-walk granularity comparison');
                ui.muted(
                    '  applies to every IntradayTrailingDrawdown trade, eval and funded',
                );
                const granularityTable = new TablePrinter(
                    GRANULARITY_TABLE_COLUMNS,
                );
                granularityTable.printHeader();
                for (const row of granularityRows) {
                    granularityTable.printRow(granularityTableRow(row));
                }
            }
        } catch (error) {
            spinner?.fail();
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;

export function granularityComparison(
    inputs: TradingInputs,
    plan: Plan,
    primary: SimOutputs,
): GranularityRow[] {
    const granularities = inputs.intradayPathStepsPerR;
    if (granularities === undefined || granularities.length <= 1) return [];
    return granularities.map((stepsPerR, index) => ({
        out:
            index === 0
                ? primary
                : simulate({
                      ...inputs.toSimInputs(plan),
                      intradayPathStepsPerR: stepsPerR,
                  }),
        stepsPerR,
    }));
}

export function granularityTableRow({
    out,
    stepsPerR,
}: GranularityRow): readonly string[] {
    return [
        String(stepsPerR),
        shareOfTrialsText(ENGINE_TEXT.format, out, out.evalPassProbability),
        shareOfTrialsText(
            ENGINE_TEXT.format,
            out,
            out.fundedSurvivalProbability,
        ),
        shareOfTrialsText(ENGINE_TEXT.format, out, out.bustProbability),
        shareOfTrialsText(ENGINE_TEXT.format, out, out.fundedBustProbability),
        formatCurrency(out.expectedMonthlyNet),
    ];
}

export function simHeaderLines(
    inputs: TradingInputs,
    plan?: Plan,
    phases: HeaderPhases = HeaderPhases.EvalAndFunded,
): readonly [risk: string, run: string] {
    const whenFunded = (text: string): string =>
        phases === HeaderPhases.EvalAndFunded ? text : '';
    const fundedDays = whenFunded(` | ${inputs.fundedHorizonDays} funded days`);
    const fundedRisk = inputs.fundedRiskPerTrade ?? inputs.riskPerTrade;
    if (inputs.replayRun !== undefined) {
        const evalRisk = inputs.ladder
            ? `ladder [${inputs.ladder.join(', ')}]`
            : `flat $${inputs.riskPerTrade}`;
        return [
            `  eval risk ${evalRisk} stop ${describeStopRule(inputs.dayStop)}${whenFunded(` | funded flat $${fundedRisk}`)}, whole contracts from the stop of each trade | commission $${inputs.commissionPerRoundTrip} a contract`,
            [
                ...replayHeaderLines(inputs.replayRun),
                `  max attempts ${inputs.maxAttempts} | seed ${inputs.seed}${fundedDays}`,
            ].join('\n'),
        ];
    }
    const fundedRr = inputs.fundedRrRatio ?? inputs.rrRatio;
    const fundedTpd = inputs.fundedTradesPerDay ?? inputs.tradesPerDay;
    const evalRisk = inputs.ladder
        ? `ladder [${inputs.ladder.join(', ')}]`
        : `flat $${inputs.riskPerTrade} x${inputs.tradesPerDay}/day`;
    return [
        `  eval risk ${evalRisk} stop ${describeStopRule(inputs.dayStop)}${whenFunded(` | funded flat $${fundedRisk}${placedFundedRiskNote(inputs, plan)} x${fundedTpd}/day 1:${fundedRr}`)}`,
        `  ${formatExactPercent(inputs.winrate)} WR | eval 1:${inputs.rrRatio} | max attempts ${inputs.maxAttempts} | seed ${inputs.seed}${fundedDays}`,
    ];
}

const NO_SINGLE_RISK_LADDER =
    'n/a (an eval ladder has no single risk per trade)';
const NO_EVAL_INSTANT_FUNDED = 'n/a (instant funded: no eval)';
const NO_PAID_FUNDED_ACCOUNT = 'n/a (no funded account was paid)';
const LIVE_TRANSFER_SUFFIX = ' (incl. live transfer cash)';
const WALK_LABEL = 'P(pass) and expected trades (random-walk approximation)';
const EV_PER_ATTEMPT_LABEL =
    'EV per attempt (ignores time; not the ranking objective)';

export function simBankrollRows(
    out: SimOutputs,
    inputs: TradingInputs,
    bankroll: BankrollInputs,
): readonly SummaryRow[] {
    if (bankroll.bankroll === null && bankroll.lossThreshold === null) {
        return [];
    }
    const rows: SummaryRow[] =
        bankroll.bankroll === null
            ? []
            : [...bankrollAffordabilityRows(out, inputs, bankroll.bankroll)];
    rows.push(...minimumBudgetRows(out, inputs, bankroll.lossThreshold));
    return rows;
}

export function simEconomicsRows(
    out: SimOutputs,
    inputs: TradingInputs,
    plan: Plan,
): readonly SummaryRow[] {
    const decomposition = attemptEconomicsOfRun(out, inputs.fundedHorizonDays);
    const economicsText = (
        render: (economics: RunAttemptEconomics) => string,
    ): string =>
        decomposition.value === null
            ? formatQuantityReason(decomposition.reason)
            : render(decomposition.value);
    const liveTransferSuffix =
        decomposition.value === null ||
        decomposition.value.liveTransferCashPerAttempt === 0
            ? ''
            : LIVE_TRANSFER_SUFFIX;
    const fundedValueSe =
        out.estimates.expectedPayoutPerFundedAccount.standardError === null
            ? null
            : out.estimates.expectedPayoutPerFundedAccount.standardError *
              out.copyAccounts;
    const fundedTrials = `(n = ${out.fundedPayoutValues.length} funded trials)`;
    const { averagePayout, payoutsPerPaidFunded } =
        paidFundedPayoutStatsOf(out);
    return [
        [
            'attempt price',
            economicsText(({ attemptCost, attemptCostStandardError }) =>
                formatCurrencyWithSe(attemptCost, attemptCostStandardError),
            ),
        ],
        [
            'eval pass per attempt',
            formatSimulatedShareWithError(
                out.attemptPassProbability,
                out.estimates.attemptPassProbability.standardError,
                out.netValues.length,
            ),
        ],
        [
            'P(payout | funded)',
            formatSimulatedShareWithError(
                out.anyPayoutGivenFundedProbability,
                out.estimates.anyPayoutGivenFundedProbability.standardError,
                out.fundedPayoutValues.length,
            ),
        ],
        [
            'payouts per paid funded account',
            payoutsPerPaidFunded === null
                ? NO_PAID_FUNDED_ACCOUNT
                : `${payoutsPerPaidFunded.toFixed(2)} ${fundedTrials}`,
        ],
        [
            'average payout per payout',
            averagePayout === null
                ? NO_PAID_FUNDED_ACCOUNT
                : `${formatCurrency(averagePayout)} ${fundedTrials}`,
        ],
        ['P(k payouts | funded)', payoutDistributionLine(out)],
        [
            fundedValueLabel(inputs.fundedHorizonDays),
            economicsText(({ fundedValue }) =>
                formatCurrencyWithSe(fundedValue, fundedValueSe),
            ),
        ],
        [
            EV_PER_ATTEMPT_LABEL,
            economicsText(({ expectedNetPerAttempt }) =>
                formatCurrencyWithSe(
                    expectedNetPerAttempt.value,
                    expectedNetPerAttempt.standardError,
                ),
            ),
        ],
        [
            'EV per attempt formula',
            economicsText((economics) =>
                filledEvFormulaText(
                    ENGINE_TEXT,
                    economics,
                    formatCurrencyWithSe(
                        economics.expectedNetPerAttempt.value,
                        economics.expectedNetPerAttempt.standardError,
                    ),
                    out.netValues.length,
                ),
            ),
        ],
        [
            `breakeven pass rate${liveTransferSuffix}`,
            economicsText(({ breakevenPassRate }) =>
                breakevenPassRate.value === null
                    ? formatQuantityReason(breakevenPassRate.reason)
                    : formatPercent(breakevenPassRate.value),
            ),
        ],
        [
            `funded value / attempt cost${liveTransferSuffix}`,
            economicsText(({ fundedValueToAttemptCost }) =>
                fundedValueToAttemptCost.value === null
                    ? formatQuantityReason(fundedValueToAttemptCost.reason)
                    : `${fundedValueToAttemptCost.value.ratio.toFixed(2)}x (net ${fundedValueToAttemptCost.value.netToOne.toLocaleString(
                          'en-US',
                          { maximumFractionDigits: 2 },
                      )}:1)`,
            ),
        ],
        ...evalPaceRows(out, inputs, plan),
        [
            'attempt pays (any payout)',
            formatSimulatedShareWithError(
                out.attemptPaysProbability,
                out.estimates.attemptPaysProbability.standardError,
                out.netValues.length,
            ),
        ],
    ];
}

export function simSpinnerLabel(planLabel: string, trials: number): string {
    return `${planLabel}: ${trials} trials`;
}

export function simSummaryRows(out: SimOutputs): readonly SummaryRow[] {
    const fundedResetRows: SummaryRow[] =
        out.expectedFundedResets > 0
            ? [
                  ['funded resets / acct', out.expectedFundedResets.toFixed(2)],
                  [
                      'funded reset fees',
                      formatCurrency(out.costBreakdown.fundedResetFeesTotal),
                  ],
              ]
            : [];
    const { bust, days, pass, timeout } = evaluationRows(out);
    return [
        pass,
        [
            'funded survive',
            shareOfTrialsText(
                ENGINE_TEXT.format,
                out,
                out.fundedSurvivalProbability,
            ),
        ],
        bust,
        [
            'bust when funded',
            shareOfTrialsText(
                ENGINE_TEXT.format,
                out,
                out.fundedBustProbability,
            ),
        ],
        [
            'inactivity closure',
            shareOfTrialsText(
                ENGINE_TEXT.format,
                out,
                out.inactivityClosureProbability,
            ),
        ],
        timeout,
        ...days,
        ['expected attempts', out.expectedAttempts.toFixed(2)],
        ['total cost', formatCurrency(out.expectedTotalCost)],
        ...fundedResetRows,
        ['cost / funded acct', formatFiniteCurrency(out.costPerFundedAccount)],
        [
            'cost / drawdown $',
            formatFiniteCurrency(out.costPerDrawdownDollar, 4),
        ],
        ['gross payout', formatCurrency(out.expectedGrossPayout)],
        ['payouts / account', out.expectedPayoutCount.toFixed(2)],
        [
            'payout / funded acct',
            formatCurrency(out.expectedPayoutPerFundedAccount),
        ],
        ['net', formatCurrency(out.expectedNet)],
        ['monthly net', formatCurrency(out.expectedMonthlyNet)],
        ['ROI on cost', formatOptionalPercent(out.roiOnCost.value)],
        ['expectancy per trade', formatCurrency(out.expectancyDollars)],
        ['max drawdown (p95)', formatCurrency(out.maxDrawdownP95)],
        ['loss streak (p95)', out.maxLosingStreakP95.toFixed(0)],
    ];
}

function bankrollAffordabilityRows(
    out: SimOutputs,
    inputs: TradingInputs,
    bankroll: Dollars,
): readonly SummaryRow[] {
    const attemptsAffordableCount = bankrollAttempts(out, bankroll);
    const isTrialUnit = inputs.maxAttempts > 1;
    const sampleRisk = bankrollRisk(
        isTrialUnit
            ? {
                  attemptPaysProbability: out.attemptPaysProbability,
                  costPerAttempt: out.expectedTotalCost,
                  netValues: out.netValues,
              }
            : out,
        bankroll,
        inputs.seed,
    );
    const sampleCount = sampleRisk.attempts;
    const batchLabel = isTrialUnit
        ? `P(batch net < 0) over ${sampleCount ?? 0} trials of up to ${inputs.maxAttempts} attempts`
        : `P(batch net < 0) over ${sampleCount ?? 0} attempts`;
    const invalidInput = formatQuantityReason(EconomicsReason.InvalidInput);

    return [
        [
            'attempts affordable',
            attemptsAffordableCount === null
                ? invalidInput
                : `${attemptsAffordableCount} at ${formatCurrency(out.costPerAttempt)} per attempt`,
        ],
        [batchLabel, formatBatchLoss(sampleRisk)],
        [
            `P(no payout from ${attemptsAffordableCount ?? 0} attempts)`,
            attemptsAffordableCount === null
                ? invalidInput
                : formatNoPayout(
                      bankrollNoPayout(out, attemptsAffordableCount),
                      independentBatches(
                          out.netValues.length,
                          attemptsAffordableCount,
                      ),
                  ),
        ],
    ];
}

function evalPaceRows(
    out: SimOutputs,
    inputs: TradingInputs,
    plan: Plan,
): readonly SummaryRow[] {
    if (inputs.replayRun !== undefined) return [];
    if (plan.isInstantFunded) {
        return [
            ['net R to pass', NO_EVAL_INSTANT_FUNDED],
            [WALK_LABEL, NO_EVAL_INSTANT_FUNDED],
        ];
    }
    if (inputs.ladder) {
        return [
            ['net R to pass', NO_SINGLE_RISK_LADDER],
            [WALK_LABEL, NO_SINGLE_RISK_LADDER],
        ];
    }
    const requiredRQuantity = requiredR(
        dollars(out.profitTarget),
        dollars(inputs.riskPerTrade),
    );
    const netRLine =
        requiredRQuantity.value === null
            ? formatQuantityReason(requiredRQuantity.reason)
            : `${requiredRQuantity.value.toFixed(1)}R`;
    const expectancy = expectancyPerTradeR(inputs.winrate, inputs.rrRatio);
    let walkLine: string;
    if (expectancy.value === null || expectancy.value < 0) {
        walkLine = 'no positive edge';
    } else {
        const pace = evalPace({
            drawdown: dollars(out.drawdownAmount),
            riskPerTrade: dollars(inputs.riskPerTrade),
            rrRatio: inputs.rrRatio,
            target: dollars(out.profitTarget),
            winrate: inputs.winrate,
        });
        walkLine =
            pace.value === null
                ? formatQuantityReason(pace.reason)
                : `${formatPercent(pace.value.passProbability)} pass, ${pace.value.expectedTradesUntilPassOrBust.toFixed(1)} trades to pass or bust (simulated trades per pass ${out.tradesPerSuccessfulAttempt.toFixed(1)})`;
    }
    return [
        ['net R to pass', netRLine],
        [WALK_LABEL, walkLine],
    ];
}

function formatBatchLoss(risk: BankrollRisk): string {
    if (risk.lossProbability === null) {
        return formatQuantityReason(EconomicsReason.InvalidInput);
    }
    const { standardError, value } = risk.lossProbability;
    return formatSimulatedShareWithError(value, standardError, LOSS_RISK_DRAWS);
}

function formatMinimumBudget(
    summary: BankrollLossRiskSummary,
    threshold: Fraction0to1 | null,
    unit: LossSampleUnit,
): string {
    const { minimumBudget } = summary;
    if (threshold !== null && minimumBudget.value !== null) {
        const { attempts, budget } = minimumBudget.value;
        return `${formatCurrency(budget)} (${attempts} ${unitWord(unit, attempts)}, P(batch net < 0) at or below ${formatExactPercent(threshold)} from there up to ${MAX_LOSS_TARGET_CAP} ${unitWord(unit, MAX_LOSS_TARGET_CAP)})`;
    }
    if (minimumBudget.value !== null) {
        return formatQuantityReason(EconomicsReason.InvalidInput);
    }
    if (minimumBudget.reason === EconomicsReason.NoPositiveEdge) {
        return 'no positive edge';
    }
    return minimumBudget.reason === EconomicsReason.ThresholdNotSet
        ? 'threshold not set'
        : formatQuantityReason(minimumBudget.reason);
}

function formatNoPayout(probability: null | number, trials: number): string {
    return probability === null
        ? formatQuantityReason(EconomicsReason.InvalidInput)
        : `${formatSimulatedShare(probability, trials)} (ignores payout size)`;
}

function formatQuantityReason(reason: EconomicsReason): string {
    return `n/a: ${economicsReasonText(ENGINE_TEXT, reason)}`;
}

function fundedValueLabel(fundedHorizonDays: number): string {
    return `funded value (engine, ${fundedHorizonDays} funded days, credit-free)`;
}

function groupRows(
    group: ReplayGroupOutputs,
    trials: number,
): readonly SummaryRow[] {
    const { expectedMostLostInOneDay: mostLost, expectedNet } = group;
    return [
        [
            'net together',
            formatCurrencyWithSe(expectedNet.value, expectedNet.standardError),
        ],
        [
            'net together P10 / P50 / P90',
            [group.netP10, group.netP50, group.netP90]
                .map((net) => formatCurrency(net))
                .join(' / '),
        ],
        [
            'P(net together < 0)',
            formatSimulatedShareWithError(
                group.pNetNegative.value,
                group.pNetNegative.standardError,
                trials,
            ),
        ],
        [
            'most accounts lost on one day (mean)',
            formatNumberWithSe(mostLost.value, mostLost.standardError),
        ],
        [
            'P(all accounts lost on one day)',
            formatSimulatedShareWithError(
                group.pAllLostOnOneDay.value,
                group.pAllLostOnOneDay.standardError,
                trials,
            ),
        ],
    ];
}

function minimumBudgetRows(
    out: SimOutputs,
    inputs: TradingInputs,
    threshold: Fraction0to1 | null,
): readonly SummaryRow[] {
    const isTrialUnit = inputs.maxAttempts > 1;
    const unit = isTrialUnit ? LossSampleUnit.Trial : LossSampleUnit.Attempt;
    const summary = bankrollLossRiskSummary(
        out.netValues,
        isTrialUnit ? out.expectedTotalCost : out.costPerAttempt,
        threshold,
        inputs.seed,
    );
    const rows: SummaryRow[] = [
        [
            'minimum budget for the loss target',
            formatMinimumBudget(summary, threshold, unit),
        ],
    ];
    const crossCheck = summary.closedFormCrossCheck?.value;
    if (crossCheck !== null && crossCheck !== undefined) {
        rows.push([
            'cross-check at that budget',
            `${formatPercent(crossCheck)} (assumes one value per paying attempt)`,
        ]);
    }
    return rows;
}

function payoutDistributionLine(
    out: Pick<
        SimOutputs,
        'fundedPayoutCountDistribution' | 'fundedPayoutValues'
    >,
): string {
    const distribution = out.fundedPayoutCountDistribution;
    return distribution.length === 0
        ? 'n/a (no trial reached funded)'
        : distribution
              .map(
                  (probability, index) =>
                      `${index === distribution.length - 1 ? '10+' : String(index)}: ${shareOfFundedText(ENGINE_TEXT.format, out, probability)}`,
              )
              .join(' | ');
}

function printEvaluation(
    inputs: TradingInputs,
    simInputs: ReplaySimInputs,
    out: EvaluationOutputs,
    start: EvalStart,
): void {
    const { maxEvalDays, plan, replayTally } = simInputs;
    ui.heading(plan.label);
    const lines = [
        ...simHeaderLines(inputs, plan, HeaderPhases.Eval),
        ...evaluationStartLines(plan, start, maxEvalDays),
        ...(replayTally === undefined ? [] : replayTallyLines(replayTally)),
    ];
    for (const line of lines) ui.muted(line);
    const { bust, days, pass, timeout } = evaluationRows(out);
    const table = new TablePrinter(SUMMARY_TABLE_COLUMNS);
    for (const row of [pass, bust, timeout, ...days]) table.printRow(row);
}

function printReplayGroup(inputs: ReplaySimInputs, accounts: number): void {
    const group = simulateReplayGroup(inputs, accounts);
    ui.heading(`${accounts} accounts on the same dates`);
    const table = new TablePrinter([
        { align: 'left', label: 'account', width: 8 },
        { label: 'eval pass', width: 10 },
        { label: 'bust when funded', width: 17 },
        { label: 'net', width: 12 },
        { label: 'monthly net', width: 12 },
        { label: 'signals taken', width: 14 },
    ]);
    table.printHeader();
    for (const { out, stream, tally } of group.members) {
        table.printRow([
            String(stream + 1),
            shareOfTrialsText(ENGINE_TEXT.format, out, out.evalPassProbability),
            shareOfTrialsText(
                ENGINE_TEXT.format,
                out,
                out.fundedBustProbability,
            ),
            formatCurrency(out.expectedNet),
            formatCurrency(out.expectedMonthlyNet),
            formatPercent(tally.shares().taken),
        ]);
    }
    for (const row of groupRows(group, inputs.trials)) ui.note(row.join('  '));
}

function unitWord(unit: LossSampleUnit, count: number): string {
    switch (unit) {
        case LossSampleUnit.Attempt: {
            return count === 1 ? 'attempt' : 'attempts';
        }
        case LossSampleUnit.Trial: {
            return count === 1 ? 'trial' : 'trials';
        }
    }
}
