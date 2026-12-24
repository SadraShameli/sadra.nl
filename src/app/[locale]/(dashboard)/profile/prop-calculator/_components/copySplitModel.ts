import {
    type BankrollPlanVariantInputs,
    type CopySplitToolsRequest,
    ToolsRequestKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { errorText } from '~/lib/i18n/ErrorText';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type SizingObjective } from '~/lib/prop-calculator/advisor';
import {
    COPY_SPLIT_NOISE_SIGMAS,
    copySplitBasisLines,
    type CopySplitFundedSizing,
    type CopySplitResult,
    type CopySplitRow,
    CopySplitRowKind,
} from '~/lib/prop-calculator/advisor/policy';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type ToolsText } from './ToolsText';

export interface CopySplitCardInputs {
    readonly splits: readonly number[];
    readonly totalRisk: number;
}

export interface CopySplitHeader {
    readonly basisLines: readonly string[];
    readonly noiseNote: null | string;
    readonly note: null | string;
    readonly title: string;
    readonly trialsText: string;
}

export interface CopySplitInputsText {
    readonly splits: string;
    readonly totalRisk: string;
}

export interface CopySplitParsedInputs {
    readonly inputs: CopySplitCardInputs | null;
    readonly issue: null | string;
}

export interface CopySplitRowView {
    readonly contracts: null | string;
    readonly cycleNet: null | string;
    readonly daysToPass: null | string;
    readonly isRefused: boolean;
    readonly isWithinNoise: boolean;
    readonly label: string;
    readonly monthlyNet: null | string;
    readonly netPerFeeDollar: null | string;
    readonly passRate: null | string;
    readonly refusal: null | string;
    readonly splitCount: number;
    readonly totalFees: null | string;
}

interface UncertainText {
    readonly standardError: null | number;
    readonly value: number;
}

export const COPY_SPLIT_DEFAULT_SPLITS: readonly number[] = [1, 2, 5, 10];

const MAX_ACCOUNTS_PER_SPLIT = 20;
const MAX_SPLITS = 12;

export function copySplitHeader(
    { t }: ToolsText,
    engineText: EngineText,
    result: CopySplitResult,
): CopySplitHeader {
    return {
        basisLines: copySplitBasisLines(engineText, result.basis),
        noiseNote:
            result.indistinguishableSplits.length === 0
                ? null
                : t('copySplit.noiseNote', {
                      sigmas: String(COPY_SPLIT_NOISE_SIGMAS),
                  }),
        note: result.isObjectiveNotApplicable
            ? t('copySplit.fallback', {
                  objective: engineText.t(
                      `advisor.objective.label.${result.objective}`,
                  ),
                  reason: engineText.t(
                      'advisor.objective.ruinFirstNotApplicable',
                  ),
              })
            : null,
        title: t('copySplit.titleObjective', {
            objective: engineText.t(
                `advisor.objective.label.${result.objective}`,
            ),
        }),
        trialsText: t('copySplit.trials', {
            trials: String(result.trialsPerSplit),
        }),
    };
}

export function copySplitRequest(
    variant: BankrollPlanVariantInputs,
    inputs: CopySplitCardInputs,
    objective: SizingObjective,
    funded: CopySplitFundedSizing,
    runId: number,
): CopySplitToolsRequest {
    return {
        funded,
        kind: ToolsRequestKind.CopySplit,
        objective,
        runId,
        splits: inputs.splits,
        totalRisk: inputs.totalRisk,
        variant,
    };
}

export function copySplitRowViews(
    toolsText: ToolsText,
    result: CopySplitResult,
): readonly CopySplitRowView[] {
    const noisy = new Set(result.indistinguishableSplits);
    return result.rows.map((row) =>
        rowView(toolsText, row, noisy.has(row.splitCount)),
    );
}

export function defaultCopySplitInputs(
    riskPerTrade: number,
    copyAccounts: number,
): CopySplitCardInputs {
    return {
        splits: [...new Set([...COPY_SPLIT_DEFAULT_SPLITS, copyAccounts])]
            .filter((split) => split <= MAX_ACCOUNTS_PER_SPLIT)
            .toSorted((a, b) => a - b),
        totalRisk: riskPerTrade * copyAccounts,
    };
}

export function parseCopySplitInputs(
    text: CopySplitInputsText,
): CopySplitParsedInputs {
    const parts = text.splits
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part !== '');
    if (parts.length === 0) {
        return refusedInputs(errorText('propTools.copySplit.empty'));
    }
    if (parts.length > MAX_SPLITS) {
        return refusedInputs(
            errorText('propTools.copySplit.tooMany', {
                max: String(MAX_SPLITS),
            }),
        );
    }
    const splits = parts.map(Number);
    if (
        splits.some(
            (split) =>
                !Number.isSafeInteger(split) ||
                split < 1 ||
                split > MAX_ACCOUNTS_PER_SPLIT,
        )
    ) {
        return refusedInputs(
            errorText('propTools.copySplit.splitRange', {
                max: String(MAX_ACCOUNTS_PER_SPLIT),
            }),
        );
    }
    if (new Set(splits).size !== splits.length) {
        return refusedInputs(errorText('propTools.copySplit.duplicate'));
    }
    const totalRisk = Number(text.totalRisk);
    return text.totalRisk.trim() === '' ||
        !Number.isFinite(totalRisk) ||
        totalRisk <= 0
        ? refusedInputs(errorText('propTools.copySplit.totalRisk'))
        : { inputs: { splits, totalRisk }, issue: null };
}

function formatRisk(format: LocaleFormat, risk: number): string {
    return format.currency(risk, Number.isSafeInteger(risk) ? 0 : 2);
}

function formatUncertain(
    { format, t }: ToolsText,
    { standardError, value }: UncertainText,
): string {
    return standardError === null
        ? format.currency(value)
        : t('copySplit.withStandardError', {
              error: format.currency(standardError),
              value: format.currency(value),
          });
}

function refusedInputs(issue: string): CopySplitParsedInputs {
    return { inputs: null, issue };
}

function rowLabel(
    { format, t }: ToolsText,
    splitCount: number,
    riskPerAccount: number,
): string {
    return t('copySplit.row', {
        count: splitCount,
        risk: formatRisk(format, riskPerAccount),
    });
}

function rowView(
    toolsText: ToolsText,
    row: CopySplitRow,
    isWithinNoise: boolean,
): CopySplitRowView {
    const { format, t } = toolsText;
    const label = rowLabel(toolsText, row.splitCount, row.riskPerAccount);
    if (row.kind === CopySplitRowKind.Refused) {
        return {
            contracts: null,
            cycleNet: null,
            daysToPass: null,
            isRefused: true,
            isWithinNoise: false,
            label,
            monthlyNet: null,
            netPerFeeDollar: null,
            passRate: null,
            refusal: row.reason,
            splitCount: row.splitCount,
            totalFees: null,
        };
    }
    const { placement } = row;
    return {
        contracts:
            placement === null
                ? null
                : t('copySplit.contractsPlaced', {
                      contracts: placement.contracts,
                      group: format.currency(
                          placement.placedRiskPerAccount * row.splitCount,
                      ),
                      perAccount: format.currency(
                          placement.placedRiskPerAccount,
                      ),
                  }),
        cycleNet: formatUncertain(toolsText, row.cycleNet),
        daysToPass:
            row.passRate > 0 ? format.fixed(row.daysToPassP50, 0) : null,
        isRefused: false,
        isWithinNoise,
        label,
        monthlyNet: formatUncertain(toolsText, row.totalMonthlyNet),
        netPerFeeDollar:
            row.netPerFeeDollar === null
                ? null
                : format.fixed(row.netPerFeeDollar, 2),
        passRate: format.simulatedShare(row.passRate, row.trials),
        refusal: null,
        splitCount: row.splitCount,
        totalFees: format.currency(row.totalFees),
    };
}
