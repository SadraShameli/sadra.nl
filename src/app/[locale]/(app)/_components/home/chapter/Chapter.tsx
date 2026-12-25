import { type ReactNode } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { type HomeSectionId } from '~/lib/site/homeSections';
import { cn } from '~/lib/utilities';

export function Chapter({
    children,
    className,
    id,
    partOf,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly id?: HomeSectionId;
    readonly partOf?: HomeSectionId;
}) {
    return (
        <section
            className={cn(
                'app-home__section',
                HEADER_SCROLL_MARGIN,
                'relative',
                className,
            )}
            data-home-section={partOf}
            id={id}
        >
            {children}
        </section>
    );
}

export function ChapterBody({
    children,
    className,
}: {
    readonly children: ReactNode;
    readonly className?: string;
}) {
    return (
        <div className={cn('mx-auto w-full max-w-site px-6', className)}>
            {children}
        </div>
    );
}
