import {
    ArrowRight,
    Check,
    ListChecks,
    type LucideIcon,
    Minus,
    TriangleAlert,
} from 'lucide-react';

import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { readAssessmentText } from '~/lib/trading/AssessmentText';

export enum ReasonKind {
    Improvement = 'improvement',
    Strength = 'strength',
    Warning = 'warning',
    Weakness = 'weakness',
}

const REASON_ICON: Readonly<Record<ReasonKind, LucideIcon>> = {
    [ReasonKind.Improvement]: ArrowRight,
    [ReasonKind.Strength]: Check,
    [ReasonKind.Warning]: TriangleAlert,
    [ReasonKind.Weakness]: Minus,
};

export function ReasonList({
    items,
    kind,
}: {
    readonly items: readonly string[];
    readonly kind: ReasonKind;
}) {
    const Icon = REASON_ICON[kind];
    const text = useText('tradeChecklist');
    return (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-sm text-foreground">
            {items.map((item) => (
                <li className="flex items-start gap-2.5" key={item}>
                    <Icon
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-ink-muted"
                    />
                    <span>{readAssessmentText(text, item)}</span>
                </li>
            ))}
        </ul>
    );
}

export function ReasonListPanel({
    className,
    emptyText,
    items,
    kind,
    title,
}: {
    readonly className?: string;
    readonly emptyText?: string;
    readonly items: readonly string[];
    readonly kind: ReasonKind;
    readonly title: string;
}) {
    return (
        <ToolPanel className={className} title={title}>
            {items.length > 0 ? (
                <ReasonList items={items} kind={kind} />
            ) : (
                <EmptyState
                    icon={ListChecks}
                    size={EmptyStateSize.Compact}
                    title={emptyText}
                />
            )}
        </ToolPanel>
    );
}
