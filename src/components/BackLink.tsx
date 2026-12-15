'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { useIntentPrefetch } from '~/app/(app)/_components/useIntentPrefetch';

import type { PageHeaderBackLink } from './PageHeader';

export function BackLink({ href, label }: PageHeaderBackLink) {
    const intent = useIntentPrefetch();
    return (
        <Link
            className="inline-flex w-fit items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
            href={href}
            {...intent}
        >
            <ArrowLeft aria-hidden className="size-4" />
            {label}
        </Link>
    );
}
