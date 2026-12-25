import { type ReactNode } from 'react';

import { ComputingIndicator } from '~/components/ComputingIndicator';
import { NotPrintedYet } from '~/components/NotPrintedYet';
import { PanelSubheading } from '~/components/PanelSubheading';
import { cn } from '~/lib/utilities';

export function ValueBlock({
    children,
    description,
    id,
    info,
    isComputing,
    title,
}: {
    readonly children: ReactNode;
    readonly description: string;
    readonly id: string;
    readonly info?: ReactNode;
    readonly isComputing: boolean;
    readonly title: string;
}) {
    const headingId = `${id}-heading`;
    return (
        <section
            aria-busy={isComputing || undefined}
            aria-labelledby={headingId}
            className="flex min-w-0 flex-col gap-4"
        >
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                    <PanelSubheading
                        className="text-base"
                        id={headingId}
                        info={info}
                    >
                        {title}
                    </PanelSubheading>
                    {isComputing && <ComputingIndicator />}
                </div>
                <p className="m-0 text-sm text-pretty text-ink-muted">
                    {description}
                </p>
            </div>
            {isComputing && <NotPrintedYet />}
            <div
                className={cn(
                    'flex min-w-0 flex-col gap-4',
                    isComputing && 'print:hidden',
                )}
            >
                {children}
            </div>
        </section>
    );
}
