'use client';

import { Radio } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { EvalLadderScope } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AppliedEvalLadderNotice';
import { PayoutBasisText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/PayoutBasisText';
import {
    useCalculatorActions,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { CheckedField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CheckedField';
import { ComputationId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import { InstrumentSelect } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InstrumentSelect';
import {
    buildLiveToolModel,
    type LiveToolCalculatorInputs,
    liveToolModelCacheKey,
    LiveToolRefusal,
    LiveToolStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/live/liveToolModel';
import {
    checkNumber,
    type NumberRule,
    numberRuleText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/numberRule';
import { runSimulation } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/runSimulation';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { useDebouncedComputation } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import {
    ToolRulebookStatus,
    useToolRulebook,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { withMargin } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/withMargin';
import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Field, FieldLabel, FieldRow } from '~/components/ui/field';
import { useText } from '~/lib/i18n/useText';
import { type LiveOutputs, TRADING_DAYS_PER_YEAR } from '~/lib/prop-calculator';
import { type UncertainValue } from '~/lib/prop-calculator/stats';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';

const LIVE_DEBOUNCE_MS = 550;
const RESULT_HEADING_ID = 'live-result-heading';
const STOP_RULE: NumberRule = {
    max: CALCULATOR_SCALAR_BOUNDS.sp.max,
    min: CALCULATOR_SCALAR_BOUNDS.sp.min,
};

export function LiveView() {
    const { format, t } = useText('propToolPages.live');
    const { t: fixFieldText } = useText('propToolPages.payoutPlanner');
    const { state } = useCalculatorInputs();
    const { rulebook, source, status } = useToolRulebook();
    const [refused, setRefused] = useState<null | {
        readonly stopPoints: null | number;
        readonly text: string;
    }>(null);
    if (refused !== null && refused.stopPoints !== state.stopPoints) {
        setRefused(null);
    }
    const refusedStop = refused?.text ?? null;
    const isRulebookLoading = status === ToolRulebookStatus.Loading;

    const modelInputs: LiveToolCalculatorInputs = {
        idleDayProbability: state.idleDayProbability,
        instrument: state.instrument,
        payoutRequestSize: state.payoutRequestSize,
        plan: state.plan,
        rrRatio: state.rrRatio,
        seed: state.seed,
        stopPoints: state.stopPoints,
        tradesPerDay: state.tradesPerDay,
        trials: state.trials,
        winrate: state.winrate,
    };
    const model = buildLiveToolModel(modelInputs, rulebook);
    const key =
        model.status === LiveToolStatus.Modeled
            ? liveToolModelCacheKey(modelInputs, rulebook)
            : model.status;

    const { error, pending, result } = useDebouncedComputation(
        ComputationId.Live,
        key,
        LIVE_DEBOUNCE_MS,
        (signal) =>
            model.status === LiveToolStatus.Modeled
                ? runSimulation(signal, 'live', {
                      input: packInputs(modelInputs),
                      payout: rulebook.payout,
                  })
                : null,
        null,
        model.status === LiveToolStatus.Modeled ? null : model.status,
    );

    return (
        <>
            <ToolPageHeading toolId={ToolId.Live} />
            <div className="app-prop-calculator__live flex flex-col gap-6">
                <InputsSummary evalLadderScope={EvalLadderScope.NotUsedHere} />
                <section aria-labelledby={RESULT_HEADING_ID}>
                    <ToolPanel
                        description={
                            model.status ===
                            LiveToolStatus.NotModeled ? undefined : (
                                <>
                                    {t('basis', {
                                        days: format.count(
                                            TRADING_DAYS_PER_YEAR,
                                        ),
                                        trials: format.count(state.trials),
                                    })}{' '}
                                    {model.status ===
                                        LiveToolStatus.Modeled && (
                                        <>
                                            <PayoutBasisText
                                                basis={{
                                                    cushion:
                                                        model.simInputs
                                                            .retainedCushion,
                                                    isEntered:
                                                        state.payoutRequestSize !==
                                                        null,
                                                    payout: model.simInputs
                                                        .payoutRequestSize,
                                                    source,
                                                }}
                                                isRulebookLoading={
                                                    isRulebookLoading
                                                }
                                            />{' '}
                                            {model.notes
                                                .map((note) =>
                                                    t(`note.${note}`),
                                                )
                                                .join(' ')}
                                        </>
                                    )}
                                </>
                            )
                        }
                        info={t('info')}
                        isComputing={
                            model.status === LiveToolStatus.Modeled && pending
                        }
                        title={t('title')}
                        titleId={RESULT_HEADING_ID}
                    >
                        {model.status === LiveToolStatus.NotModeled ? (
                            <EmptyState
                                description={t(`notModeled.${model.reason}`)}
                                icon={Radio}
                                size={EmptyStateSize.Compact}
                                title={t('noStage')}
                            />
                        ) : (
                            <>
                                <LiveSizingFields
                                    onRefusedStop={(text) =>
                                        setRefused(
                                            text === null
                                                ? null
                                                : {
                                                      stopPoints:
                                                          state.stopPoints,
                                                      text,
                                                  },
                                        )
                                    }
                                    refusedStop={refusedStop}
                                />
                                {refusedStop === null ? (
                                    model.status === LiveToolStatus.Modeled ? (
                                        <LiveComputationResult
                                            error={error}
                                            pending={pending}
                                            result={result}
                                        />
                                    ) : model.refusal ===
                                      LiveToolRefusal.Sizing ? (
                                        <EmptyState
                                            size={EmptyStateSize.Compact}
                                            title={t(
                                                `refusal.${sizingRefusalOf(state)}`,
                                            )}
                                        />
                                    ) : (
                                        <SimulationFailureNotice
                                            message={t(
                                                `refusal.${model.refusal}`,
                                            )}
                                        />
                                    )
                                ) : (
                                    <EmptyState
                                        size={EmptyStateSize.Compact}
                                        title={fixFieldText('fixField', {
                                            count: 1,
                                        })}
                                    />
                                )}
                            </>
                        )}
                    </ToolPanel>
                </section>
            </div>
        </>
    );
}

function LiveComputationResult({
    error,
    pending,
    result,
}: {
    error: null | string;
    pending: boolean;
    result: LiveOutputs | null;
}) {
    if (error !== null) return <SimulationFailureNotice message={error} />;
    return (
        <LiveResultSummary out={result === null || pending ? null : result} />
    );
}

function LiveResultSummary({ out }: { out: LiveOutputs | null }) {
    const { format, t } = useText('propToolPages.live');
    const show = (write: (ready: LiveOutputs) => ReactNode) =>
        out === null ? null : write(out);
    const amount = ({ standardError, value }: UncertainValue) =>
        standardError === null || value === 0
            ? format.currency(value)
            : withMargin(
                  format.currency(value),
                  format.currency(standardError),
              );
    const days = ({ standardError, value }: UncertainValue) => {
        const text = format.days(value);
        return standardError !== null && value > 0
            ? withMargin(text, format.number(standardError, 1))
            : text;
    };
    const share = (
        { standardError, value }: UncertainValue,
        { cumulativeWithdrawalsAtHorizon }: LiveOutputs,
    ) =>
        format.simulatedShareWithError(
            value,
            standardError,
            cumulativeWithdrawalsAtHorizon.length,
        );
    return (
        <StatStrip
            isLoading={out === null}
            items={[
                {
                    id: 'bust-probability',
                    label: t('bustProbability'),
                    value: show((ready) =>
                        share(ready.estimates.liveBustProbability, ready),
                    ),
                },
                {
                    id: 'inactivity-closure',
                    label: t('inactivityClosure'),
                    value: show((ready) =>
                        share(
                            ready.estimates.liveInactivityClosureProbability,
                            ready,
                        ),
                    ),
                },
                {
                    id: 'median-days-to-bust',
                    label: t('daysToBust'),
                    value: show(({ estimates }) => (
                        <ValueOrMissing
                            reason={t('noBust')}
                            value={days(estimates.medianDaysToBust)}
                        />
                    )),
                },
                {
                    id: 'median-days-to-first-withdrawal',
                    label: t('daysToFirstWithdrawal'),
                    value: show(({ estimates }) => (
                        <ValueOrMissing
                            reason={t('noWithdrawal')}
                            value={days(estimates.medianDaysToFirstWithdrawal)}
                        />
                    )),
                },
                {
                    id: 'withdrawals-by-horizon',
                    label: t('withdrawalsByHorizon'),
                    value: show(({ estimates }) =>
                        amount(estimates.cumulativeWithdrawalsP50),
                    ),
                },
                {
                    id: 'expected-annual-withdrawals',
                    label: t('expectedAnnualWithdrawals'),
                    value: show(({ estimates }) =>
                        amount(estimates.expectedAnnualWithdrawalRate),
                    ),
                },
            ]}
            mostColumns={3}
        />
    );
}

function LiveSizingFields({
    onRefusedStop,
    refusedStop,
}: {
    readonly onRefusedStop: (text: null | string) => void;
    readonly refusedStop: null | string;
}) {
    const text = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = useText('propToolPages.live');
    const { state } = useCalculatorInputs();
    const { setInstrument, setStopPoints } = useCalculatorActions();
    return (
        <FieldRow columns={3}>
            <Field>
                <FieldLabel htmlFor="live-instrument">
                    {t('instrument')}
                </FieldLabel>
                <InstrumentSelect
                    id="live-instrument"
                    instrument={state.instrument}
                    noneLabel={t('chooseInstrument')}
                    onInstrumentChange={setInstrument}
                />
            </Field>
            <CheckedField
                error={
                    refusedStop === null
                        ? null
                        : numberRuleText(text, STOP_RULE)
                }
                id="live-stop"
                label={toolsText.t('fieldLabel.stopPoints')}
                onTextChange={(next) => {
                    const { value } = checkNumber(next, STOP_RULE);
                    onRefusedStop(value === null ? next : null);
                    if (value !== null) setStopPoints(value);
                }}
                placeholder={text.t('numberRule.example', { value: '25' })}
                text={refusedStop ?? state.stopPoints?.toString() ?? ''}
            />
        </FieldRow>
    );
}

function sizingRefusalOf({
    instrument,
    stopPoints,
}: Pick<LiveToolCalculatorInputs, 'instrument' | 'stopPoints'>) {
    if (instrument !== null) return 'stop';
    return stopPoints === null ? 'sizing' : 'instrument';
}
