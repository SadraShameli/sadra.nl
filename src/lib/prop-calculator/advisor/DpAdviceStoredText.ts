import { z } from 'zod';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { parseEnum } from '~/lib/utilities';

export enum DpGateMetric {
    CreditFree = 'credit-free',
    CreditInclusive = 'credit-inclusive',
}

export enum DpGateResultKind {
    BelowFlat = 'below-flat',
    BelowFlatAmounts = 'below-flat-amounts',
    Cushion = 'cushion',
    ExitCode = 'exit-code',
    Iterations = 'iterations',
    SolveCapReached = 'solve-cap-reached',
    UnconvergedLevels = 'unconverged-levels',
}

export enum DpIneligibleKind {
    EvalPhase = 'eval-phase',
    FundedPhase = 'funded-phase',
    InstantFunded = 'instant-funded',
}

export type DpGateResult =
    | {
          readonly code: number;
          readonly kind: DpGateResultKind.ExitCode;
      }
    | {
          readonly count: number;
          readonly kind: DpGateResultKind.Iterations;
          readonly minimum: number;
      }
    | {
          readonly count: number;
          readonly kind: DpGateResultKind.UnconvergedLevels;
      }
    | {
          readonly dp: number;
          readonly flat: number;
          readonly kind: DpGateResultKind.BelowFlatAmounts;
          readonly metric: DpGateMetric;
      }
    | {
          readonly dp: number;
          readonly flat: number;
          readonly kind: DpGateResultKind.Cushion;
      }
    | {
          readonly kind: DpGateResultKind.BelowFlat;
          readonly metric: DpGateMetric;
          readonly ratio: number;
      }
    | { readonly kind: DpGateResultKind.SolveCapReached };

export interface DpIneligibility {
    readonly kind: DpIneligibleKind;
    readonly planLabel: string;
}

type Captures = Readonly<Record<string, string | undefined>>;

const GATE_RESULT_READERS: readonly (readonly [
    RegExp,
    (captures: Captures) => DpGateResult | null,
])[] = [
    [
        /^(?<ratio>-?[\d.]+)x best flat \((?<metric>[a-z-]+)\)$/u,
        ({ metric, ratio }) => {
            const known = metricOf(metric);
            return known === null
                ? null
                : {
                      kind: DpGateResultKind.BelowFlat,
                      metric: known,
                      ratio: figureOf(ratio),
                  };
        },
    ],
    [
        /^(?<dp>-?\$[\d,.]+) against a best flat of (?<flat>-?\$[\d,.]+) \((?<metric>[a-z-]+)\)$/u,
        ({ dp, flat, metric }) => {
            const known = metricOf(metric);
            return known === null
                ? null
                : {
                      dp: figureOf(dp),
                      flat: figureOf(flat),
                      kind: DpGateResultKind.BelowFlatAmounts,
                      metric: known,
                  };
        },
    ],
    [
        /^DP retained cushion (?<dp>-?\$[\d,.]+) against the flat baseline (?<flat>-?\$[\d,.]+)$/u,
        ({ dp, flat }) => ({
            dp: figureOf(dp),
            flat: figureOf(flat),
            kind: DpGateResultKind.Cushion,
        }),
    ],
    [
        /^exit (?<code>\d+)$/u,
        ({ code }) => ({
            code: figureOf(code),
            kind: DpGateResultKind.ExitCode,
        }),
    ],
    [
        /^(?<count>\d+) of (?<minimum>\d+) iterations$/u,
        ({ count, minimum }) => ({
            count: figureOf(count),
            kind: DpGateResultKind.Iterations,
            minimum: figureOf(minimum),
        }),
    ],
    [
        /^solve-cap-reached$/u,
        () => ({ kind: DpGateResultKind.SolveCapReached }),
    ],
    [
        /^(?<count>\d+) unconverged funded levels?$/u,
        ({ count }) => ({
            count: figureOf(count),
            kind: DpGateResultKind.UnconvergedLevels,
        }),
    ],
];

const INELIGIBLE_SENTENCES: Readonly<Record<DpIneligibleKind, RegExp>> = {
    [DpIneligibleKind.EvalPhase]:
        /^(?<plan>.+?): eval phase is not DP-eligible/u,
    [DpIneligibleKind.FundedPhase]:
        /^(?<plan>.+?): funded phase is not DP-eligible/u,
    [DpIneligibleKind.InstantFunded]:
        /^(?<plan>.+?) is instant-funded, so there is no eval phase/u,
};

const CALENDAR_WEEK_SENTENCE =
    /^closes its funded phase for an empty (?<sessions>\d+)-session calendar week/u;

const figureSchema = z.coerce.number();

const { currency, number } = localeFormat(Locale.English);

export function readCalendarWeekSessions(stored: string): null | number {
    const captures = CALENDAR_WEEK_SENTENCE.exec(stored)?.groups;
    return captures === undefined ? null : figureOf(captures.sessions);
}

export function readDpGateResult(stored: string): DpGateResult | null {
    for (const [sentence, read] of GATE_RESULT_READERS) {
        const match = sentence.exec(stored);
        if (match !== null) return read(match.groups ?? {});
    }
    return null;
}

export function readDpIneligibility(stored: string): DpIneligibility | null {
    for (const kind of Object.values(DpIneligibleKind)) {
        const planLabel = INELIGIBLE_SENTENCES[kind].exec(stored)?.groups?.plan;
        if (planLabel !== undefined) return { kind, planLabel };
    }
    return null;
}

export function writtenCalendarWeek(sessions: number): string {
    return `closes its funded phase for an empty ${String(sessions)}-session calendar week`;
}

export function writtenDpGateResult(result: DpGateResult): string {
    switch (result.kind) {
        case DpGateResultKind.BelowFlat: {
            return `${number(result.ratio)}x best flat (${result.metric})`;
        }
        case DpGateResultKind.BelowFlatAmounts: {
            return `${currency(result.dp)} against a best flat of ${currency(result.flat)} (${result.metric})`;
        }
        case DpGateResultKind.Cushion: {
            return `DP retained cushion ${currency(result.dp)} against the flat baseline ${currency(result.flat)}`;
        }
        case DpGateResultKind.ExitCode: {
            return `exit ${String(result.code)}`;
        }
        case DpGateResultKind.Iterations: {
            return `${String(result.count)} of ${String(result.minimum)} iterations`;
        }
        case DpGateResultKind.SolveCapReached: {
            return 'solve-cap-reached';
        }
        case DpGateResultKind.UnconvergedLevels: {
            return `${String(result.count)} unconverged funded ${result.count === 1 ? 'level' : 'levels'}`;
        }
    }
}

export function writtenDpIneligibility({
    kind,
    planLabel,
}: DpIneligibility): string {
    switch (kind) {
        case DpIneligibleKind.EvalPhase: {
            return `${planLabel}: eval phase is not DP-eligible`;
        }
        case DpIneligibleKind.FundedPhase: {
            return `${planLabel}: funded phase is not DP-eligible`;
        }
        case DpIneligibleKind.InstantFunded: {
            return `${planLabel} is instant-funded, so there is no eval phase`;
        }
    }
}

function figureOf(text: string | undefined): number {
    return figureSchema.parse(text?.replaceAll(/[$,]/gu, ''));
}

function metricOf(text: string | undefined): DpGateMetric | null {
    return parseEnum(DpGateMetric, text ?? null);
}
