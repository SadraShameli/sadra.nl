import { type ComponentProps, type ReactNode } from 'react';

import { TextWithInfo } from '~/components/TextWithInfo';
import { cn } from '~/lib/utilities';

type InfoNoteProperties = ComponentProps<'div'> & {
    readonly children: ReactNode;
    readonly info?: ReactNode;
    readonly infoTitle?: string;
};

export function InfoNote({
    children,
    className,
    info,
    infoTitle,
    ...properties
}: InfoNoteProperties) {
    return (
        <div
            className={cn('app-info-note', 'text-sm text-ink-muted', className)}
            {...properties}
        >
            {infoTitle === undefined ? (
                children
            ) : (
                <TextWithInfo info={info} title={infoTitle}>
                    {children}
                </TextWithInfo>
            )}
        </div>
    );
}
