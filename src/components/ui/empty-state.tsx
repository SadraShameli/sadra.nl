import type * as React from 'react';

import { type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Card, CardContent } from '~/components/ui/card';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '~/components/ui/empty';
import { cn } from '~/lib/utilities';

export enum EmptyStateSize {
    Compact = 'compact',
    Default = 'default',
}

interface EmptyStateProperties {
    readonly action?: React.ReactNode;
    readonly className?: string;
    readonly description?: React.ReactNode;
    readonly icon?: LucideIcon;
    readonly size?: EmptyStateSize;
    readonly title: React.ReactNode;
}

export function EmptyState({
    action,
    className,
    description,
    icon: Icon,
    size = EmptyStateSize.Default,
    title,
}: EmptyStateProperties) {
    if (size === EmptyStateSize.Compact)
        return (
            <EmptyLine
                action={action}
                className={className}
                description={description}
                title={title}
            />
        );
    return (
        <Empty className={cn('min-h-40', className)}>
            <EmptyHeader>
                {Icon && (
                    <EmptyMedia variant="icon">
                        <Icon aria-hidden />
                    </EmptyMedia>
                )}
                <EmptyTitle>{title}</EmptyTitle>
                {description && (
                    <EmptyDescription>{description}</EmptyDescription>
                )}
            </EmptyHeader>
            {action && <EmptyContent>{action}</EmptyContent>}
        </Empty>
    );
}

export function EmptyStatePanel(properties: EmptyStateProperties) {
    return (
        <Card>
            <CardContent>
                <EmptyState {...properties} />
            </CardContent>
        </Card>
    );
}

export function NoMatchesState({
    icon,
    noun,
}: {
    readonly icon: LucideIcon;
    readonly noun: string;
}) {
    const t = useTranslations('common.emptyState');
    return (
        <EmptyState
            description={t('noMatchesHint')}
            icon={icon}
            size={EmptyStateSize.Compact}
            title={t('noMatches', { noun })}
        />
    );
}

function EmptyLine({
    action,
    className,
    description,
    title,
}: Omit<EmptyStateProperties, 'icon' | 'size'>) {
    return (
        <Empty
            className={cn(
                'flex-none flex-row flex-wrap justify-between text-left',
                className,
            )}
        >
            <div className="flex min-w-0 flex-col gap-0.5">
                <EmptyTitle
                    className={
                        description
                            ? undefined
                            : 'font-normal text-muted-foreground'
                    }
                >
                    {title}
                </EmptyTitle>
                {description && (
                    <EmptyDescription className="max-w-none text-pretty">
                        {description}
                    </EmptyDescription>
                )}
            </div>
            {action}
        </Empty>
    );
}
