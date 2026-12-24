import { type Route } from 'next';
import Link from 'next/link';
import { type ReactNode } from 'react';

import { ObjectCard, ObjectCardSize } from '~/components/ObjectCard';
import { PageTransition } from '~/components/PageTransition';
import { type EmphasisHeading } from '~/lib/site/content';

export function LegalDocument({
    children,
    heading,
    lead,
    object,
    related,
}: {
    readonly children: ReactNode;
    readonly heading: EmphasisHeading;
    readonly lead?: string;
    readonly object: ReactNode;
    readonly related: { readonly href: Route; readonly label: string };
}) {
    return (
        <PageTransition>
            <article>
                <ObjectCard
                    heading={heading}
                    lead={lead}
                    object={object}
                    size={ObjectCardSize.Wide}
                >
                    {children}
                    <nav
                        aria-label="Legal"
                        className="legal-footer object-card__rise"
                    >
                        <Link href={related.href}>{related.label}</Link>
                    </nav>
                </ObjectCard>
            </article>
        </PageTransition>
    );
}
