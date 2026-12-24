import { type ReactNode, ViewTransition } from 'react';

import { ObjectCard, ObjectCardSize } from '~/components/ObjectCard';
import { type EmphasisHeading } from '~/lib/site/content';

enum AuthTransition {
    Card = 'auth-card',
    Fade = 'page-fade',
    Footer = 'auth-footer',
}

export function AuthCard({
    children,
    footer,
    heading,
    object,
    refusals,
}: {
    readonly children: ReactNode;
    readonly footer?: ReactNode;
    readonly heading: EmphasisHeading;
    readonly object?: ReactNode;
    readonly refusals?: number;
}) {
    return (
        <main className="app-auth__page">
            <SharedTransition name={AuthTransition.Card}>
                <ObjectCard
                    heading={heading}
                    object={object}
                    refusals={refusals}
                    size={ObjectCardSize.Compact}
                >
                    {children}
                </ObjectCard>
            </SharedTransition>
            {footer === undefined ? null : (
                <SharedTransition name={AuthTransition.Footer}>
                    <div className="app-auth__footer">{footer}</div>
                </SharedTransition>
            )}
        </main>
    );
}

function SharedTransition({
    children,
    name,
}: {
    readonly children: ReactNode;
    readonly name: AuthTransition.Card | AuthTransition.Footer;
}) {
    return (
        <ViewTransition
            default="none"
            enter={AuthTransition.Fade}
            exit={AuthTransition.Fade}
            name={name}
            share={name}
        >
            {children}
        </ViewTransition>
    );
}
