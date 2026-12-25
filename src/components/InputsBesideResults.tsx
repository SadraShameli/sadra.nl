import { type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

export function InputsBesideResults({
    answer,
    className,
    inputs,
    results,
}: {
    readonly answer?: ReactNode;
    readonly className?: string;
    readonly inputs: ReactNode;
    readonly results: ReactNode;
}) {
    return (
        <div
            className={cn(
                'app-inputs-beside-results',
                'grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start',
                answer !== undefined && 'lg:grid-rows-[auto_1fr]',
                className,
            )}
        >
            <div
                className={cn(
                    'flex min-w-0 flex-col gap-4',
                    answer !== undefined && 'lg:row-span-2',
                )}
            >
                {inputs}
            </div>
            {answer === undefined ? null : (
                <div className="min-w-0 max-lg:order-first">{answer}</div>
            )}
            <div className="flex min-w-0 flex-col gap-4 empty:hidden">
                {results}
            </div>
        </div>
    );
}
