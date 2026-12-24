'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { Link, type LinkProperties } from '~/lib/i18n/navigation';
import { withQuery } from '~/lib/site/routes';

import {
    type AuthRoute,
    type QueryParameters,
    withCallbackUrl,
} from './callbackLinks';

type AuthLinkProperties = Omit<LinkProperties, 'href'> & {
    readonly href: AuthRoute;
    readonly parameters?: QueryParameters;
};

export function AuthLink({
    href,
    parameters = {},
    ...properties
}: AuthLinkProperties) {
    return (
        <Suspense
            fallback={
                <Link {...properties} href={withQuery(href, parameters)} />
            }
        >
            <CallbackLink {...properties} href={href} parameters={parameters} />
        </Suspense>
    );
}

function CallbackLink({ href, parameters, ...properties }: AuthLinkProperties) {
    return (
        <Link
            {...properties}
            href={withCallbackUrl(href, useSearchParams(), parameters)}
        />
    );
}
