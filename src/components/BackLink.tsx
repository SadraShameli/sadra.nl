'use client';

import { ArrowLeft } from 'lucide-react';

import { useIntentPrefetch } from '~/app/[locale]/(app)/_components/useIntentPrefetch';
import { BlockableLink } from '~/components/NavigationBlocker';

import type { PageHeaderBackLink } from './PageHeader';

export function BackLink({ href, label }: PageHeaderBackLink) {
    const intent = useIntentPrefetch();
    return (
        <BlockableLink
            className="relative inline-flex w-fit items-center gap-1.5 rounded-sm text-sm text-ink-muted transition-colors before:absolute before:-inset-x-2 before:-inset-y-2.5 hover:text-ink md:before:hidden"
            href={href}
            {...intent}
        >
            <ArrowLeft aria-hidden className="size-4" />
            {label}
        </BlockableLink>
    );
}
