'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { type ComponentProps, Suspense } from 'react';

import { withQuery } from '~/lib/site/routes';

import {
    type AuthRoute,
    type QueryParameters,
    withCallbackUrl,
} from './callbackLinks';

type AuthLinkProperties = Omit<ComponentProps<typeof Link>, 'href'> & {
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
