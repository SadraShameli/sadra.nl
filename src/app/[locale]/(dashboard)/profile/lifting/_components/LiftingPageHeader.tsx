'use client';

import { PageHeader } from '~/components/PageHeader';

export function LiftingPageHeader({
    description,
    title,
}: {
    readonly description: string;
    readonly title: string;
}) {
    return <PageHeader lead={description} title={title} />;
}
