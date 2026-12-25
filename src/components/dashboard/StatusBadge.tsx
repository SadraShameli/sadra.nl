import { type ReactNode } from 'react';

import { Badge } from '~/components/ui/badge';

export enum StatusBadgeTone {
    Attention = 'attention',
    Failed = 'failed',
    Neutral = 'neutral',
    Quiet = 'quiet',
}

const TONE_VARIANT = {
    [StatusBadgeTone.Attention]: 'default',
    [StatusBadgeTone.Failed]: 'destructive',
    [StatusBadgeTone.Neutral]: 'outline',
    [StatusBadgeTone.Quiet]: 'secondary',
} as const satisfies Readonly<Record<StatusBadgeTone, string>>;

export function StatusBadge({
    children,
    className,
    tone = StatusBadgeTone.Neutral,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly tone?: StatusBadgeTone;
}) {
    return (
        <Badge className={className} variant={TONE_VARIANT[tone]}>
            {children}
        </Badge>
    );
}
