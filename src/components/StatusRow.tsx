import {
    CircleCheck,
    CircleX,
    Info,
    type LucideIcon,
    TriangleAlert,
} from 'lucide-react';
import { type ReactNode } from 'react';

import { ErrorTextLine } from '~/components/ErrorTextLine';
import { cn } from '~/lib/utilities';

export enum StatusTone {
    Fail = 'fail',
    Neutral = 'neutral',
    Pass = 'pass',
    Warn = 'warn',
}

const STATUS_ICON: Readonly<Record<StatusTone, LucideIcon>> = {
    [StatusTone.Fail]: CircleX,
    [StatusTone.Neutral]: Info,
    [StatusTone.Pass]: CircleCheck,
    [StatusTone.Warn]: TriangleAlert,
};

export function StatusRow({
    actions,
    className,
    detail,
    meter,
    title,
    tone,
    value,
}: {
    readonly actions?: ReactNode;
    readonly className?: string;
    readonly detail?: ReactNode;
    readonly meter?: { readonly filled: number; readonly total: number };
    readonly title: ReactNode;
    readonly tone: StatusTone;
    readonly value?: ReactNode;
}) {
    const Icon = STATUS_ICON[tone];
    return (
        <div
            className={cn(
                'app-status-row',
                'flex flex-col gap-3 rounded-2xl border border-line px-4 py-3',
                className,
            )}
            role="status"
        >
            <div className="flex flex-wrap items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-ink">
                    <Icon aria-hidden className="size-4.5" />
                </span>
                <div
                    className={cn(
                        'flex min-w-0 flex-1 flex-col gap-0.5',
                        actions !== undefined && 'basis-48',
                    )}
                >
                    <p
                        className={cn(
                            'm-0 text-sm text-pretty text-foreground',
                            (tone !== StatusTone.Neutral ||
                                detail !== undefined) &&
                                'font-medium',
                        )}
                    >
                        {typeof title === 'string' ? (
                            <ErrorTextLine text={title} />
                        ) : (
                            title
                        )}
                    </p>
                    {detail !== undefined && (
                        <p className="m-0 text-xs text-pretty text-muted-foreground">
                            {typeof detail === 'string' ? (
                                <ErrorTextLine text={detail} />
                            ) : (
                                detail
                            )}
                        </p>
                    )}
                </div>
                {value !== undefined && (
                    <span className="text-lg font-semibold text-foreground tabular-nums">
                        {value}
                    </span>
                )}
                {actions !== undefined && (
                    <div className="flex flex-wrap items-center gap-2">
                        {actions}
                    </div>
                )}
            </div>
            {meter !== undefined && (
                <div aria-hidden className="flex gap-1">
                    {Array.from({ length: meter.total }, (_, index) => (
                        <span
                            className={cn(
                                'h-1.5 flex-1 rounded-full bg-muted',
                                index < meter.filled && 'bg-camel',
                            )}
                            key={index}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
