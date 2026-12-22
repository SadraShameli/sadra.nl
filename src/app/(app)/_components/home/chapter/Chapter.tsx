import { type ReactNode } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/(app)/_components/headerHeight';
import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { homeSection, type HomeSectionId } from '~/lib/site/homeSections';
import { cn } from '~/lib/utilities';

import { SessionRule } from './SessionRule';

export function Chapter({
    children,
    className,
    id,
    tone,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly id: HomeSectionId;
    readonly tone: SectionTone;
}) {
    return (
        <section
            className={cn(
                'app-home__section',
                HEADER_SCROLL_MARGIN,
                'relative',
                tone === SectionTone.Alternate && 'bg-ground-alt/85',
                className,
            )}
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

export function ChapterRule({
    className,
    id,
}: {
    readonly className?: string;
    readonly id: HomeSectionId;
}) {
    const { eyebrow, sessionMinute } = homeSection(id);
    return (
        <SessionRule
            className={className}
            label={eyebrow}
            startMinute={sessionMinute}
        />
    );
}
