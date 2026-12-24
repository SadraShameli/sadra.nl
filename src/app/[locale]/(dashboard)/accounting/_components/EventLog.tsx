'use client';

import {
    Activity,
    CircleX,
    type LucideIcon,
    TriangleAlert,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import type { LogLevel } from '~/lib/accounting/runner-types';

import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

export interface LogLine {
    level: LogLevel;
    message: string;
    ts: number;
}

type MarkedLevel = Exclude<LogLevel, 'info'>;

const LEVEL_ICON: Readonly<Record<MarkedLevel, LucideIcon>> = {
    error: CircleX,
    warn: TriangleAlert,
};

interface Properties {
    className?: string;
    lines: LogLine[];
    maxHeight?: string;
}

export function EventLog({
    className,
    lines,
    maxHeight = 'max-h-72',
}: Properties) {
    const { format, t } = useText('accounting.runs.log');
    const scrollReference = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = scrollReference.current;
        if (element) element.scrollTop = element.scrollHeight;
    }, [lines]);
    if (lines.length === 0) {
        return (
            <EmptyState
                className={className}
                description={t('emptyDescription')}
                icon={Activity}
                size={EmptyStateSize.Compact}
                title={t('emptyTitle')}
            />
        );
    }
    return (
        <div
            className={cn(
                'app-accounting__event-log',
                'overflow-y-auto rounded-lg border border-line-faint bg-surface-sunken p-4 font-mono text-xs/relaxed',
                maxHeight,
                className,
            )}
            ref={scrollReference}
        >
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {lines.map((l, index) => (
                    <li className="flex items-start gap-2 text-ink" key={index}>
                        <span className="shrink-0 text-ink-muted tabular-nums">
                            {format.timeWithSeconds(new Date(l.ts))}
                        </span>
                        <LevelMarker level={l.level} />
                        <span className="wrap-break-word">{l.message}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function LevelMarker({ level }: { readonly level: LogLevel }) {
    const t = useTranslations('accounting.runs.log');
    if (level === 'info')
        return <span aria-hidden className="w-3.5 shrink-0" />;
    const Icon = LEVEL_ICON[level];
    return (
        <span className="flex h-lh shrink-0 items-center">
            <Icon aria-hidden className="size-3.5" />
            <span className="sr-only">{t(level)}:</span>
        </span>
    );
}
