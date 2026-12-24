'use client';

import { ArrowLeft } from 'lucide-react';

import { useIntentPrefetch } from '~/app/[locale]/(app)/_components/useIntentPrefetch';
import { BlockableLink } from '~/components/NavigationBlocker';

import type { PageHeaderBackLink } from './PageHeader';

export function BackLink({ href, label }: PageHeaderBackLink) {
    const intent = useIntentPrefetch();
    return (
        <BlockableLink
            className="inline-flex w-fit items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
            href={href}
            {...intent}
        >
            <ArrowLeft aria-hidden className="size-4" />
            {label}
        </BlockableLink>
    );
}
