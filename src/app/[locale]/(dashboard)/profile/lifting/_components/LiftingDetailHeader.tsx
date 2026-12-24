import { type ReactNode } from 'react';

import { PageHeader, type PageHeaderBackLink } from '~/components/PageHeader';
import { Badge } from '~/components/ui/badge';
import { SkeletonText } from '~/components/ui/skeleton';

export function LiftingDetailHeader({
    backLink,
    description,
    meta,
    title,
}: {
    readonly backLink: PageHeaderBackLink;
    readonly description: ReactNode;
    readonly meta: readonly ReactNode[];
    readonly title: ReactNode;
}) {
    return (
        <PageHeader
            backLink={backLink}
            className="mb-0"
            lead={description ?? undefined}
            meta={
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                    {meta.map((item, index) => (
                        <li key={index}>
                            <Badge>{item}</Badge>
                        </li>
                    ))}
                </ul>
            }
            title={title}
        />
    );
}

export function PendingDetailHeader({
    backLink,
    description,
    metaWidths,
}: {
    readonly backLink: PageHeaderBackLink;
    readonly description?: ReactNode;
    readonly metaWidths: readonly string[];
}) {
    return (
        <LiftingDetailHeader
            backLink={backLink}
            description={description}
            meta={metaWidths.map((width) => (
                <span key={width}>
                    <SkeletonText className={width} />
                </span>
            ))}
            title={<SkeletonText className="w-56" />}
        />
    );
}
