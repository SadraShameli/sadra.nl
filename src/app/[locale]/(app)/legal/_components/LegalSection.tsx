import { type ReactNode } from 'react';

import { ToolSectionHeading } from '~/components/ToolSectionHeading';

export function LegalSection({
    children,
    title,
}: {
    readonly children: ReactNode;
    readonly title: string;
}) {
    return (
        <section className="legal-section object-card__rise">
            <ToolSectionHeading>{title}</ToolSectionHeading>
            {children}
        </section>
    );
}
