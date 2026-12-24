'use client';

import { type ReactNode } from 'react';

import { Link } from '~/lib/i18n/navigation';
import { homeSectionHref, type HomeSectionId } from '~/lib/site/homeSections';

import { clickedLink, returnToSection } from './sectionClick';

export function HomeSectionLink({
    children,
    className,
    section,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly section: HomeSectionId;
}) {
    return (
        <Link
            className={className}
            href={homeSectionHref(section)}
            onClick={(event) => {
                const link = clickedLink(event);
                if (link !== null) returnToSection(link);
            }}
        >
            {children}
        </Link>
    );
}
