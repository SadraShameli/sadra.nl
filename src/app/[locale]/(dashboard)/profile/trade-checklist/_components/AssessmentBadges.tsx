import type { Outcome } from '~/lib/trading/types';

import { Badge } from '~/components/ui/badge';
import { type TextContext, type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    EXECUTION_DEVIATION_VALUES,
    RECOMMENDATION_VALUES,
} from '~/lib/trading/types';
import { cn } from '~/lib/utilities';

export const MENTAL_FLAGS = [
    'hesitation',
    'distracted',
    'revengeOrFomo',
    'boredomHunt',
] as const;

export type MentalFlag = (typeof MENTAL_FLAGS)[number];

export function assessmentLabel(
    { format, t }: TextContext<'tradeChecklist'>,
    {
        createdAt,
        grade,
    }: {
        readonly createdAt: Date | string;
        readonly grade: string;
    },
    displayDateTime: (value: Date | string) => string = format.dateTime,
): string {
    return t('labels.assessment', {
        date: displayDateTime(createdAt),
        grade: gradeText(grade),
    });
}

export function executionDeviationLabel(
    t: Translator<'tradeChecklist'>,
    value: string,
): string {
    const known = EXECUTION_DEVIATION_VALUES.find(
        (deviation) => deviation === value,
    );
    return known === undefined ? value : t(`labels.deviations.${known}`);
}

export function gradeText(grade: string): string {
    return grade.replace('-', '\u{2212}');
}

export function GradeTile({
    className,
    grade,
}: {
    readonly className?: string;
    readonly grade: string;
}) {
    return (
        <span
            className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-muted font-serif text-lg text-foreground',
                className,
            )}
        >
            {gradeText(grade)}
        </span>
    );
}

export function OutcomeBadge({
    outcome,
    outcomeR,
}: {
    readonly outcome: Outcome;
    readonly outcomeR: null | number;
}) {
    const { format, t } = useText('tradeChecklist');
    return (
        <Badge className="gap-1.5">
            {t(`labels.outcomes.${outcome}`)}
            {outcomeR !== null && (
                <span className="tabular-nums">{format.r(outcomeR, 1)}</span>
            )}
        </Badge>
    );
}

export function recommendationLabel(
    t: Translator<'tradeChecklist'>,
    value: string,
): string {
    const known = RECOMMENDATION_VALUES.find(
        (recommendation) => recommendation === value,
    );
    return known === undefined ? value : t(`labels.recommendations.${known}`);
}
