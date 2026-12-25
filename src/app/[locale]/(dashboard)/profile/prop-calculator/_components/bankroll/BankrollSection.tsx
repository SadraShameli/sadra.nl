import { type ReactNode } from 'react';

import { ToolPanel } from '~/components/ToolPanel';

interface BankrollSectionProperties {
    readonly children: ReactNode;
    readonly headingId: string;
    readonly info: ReactNode;
    readonly isComputing?: boolean;
    readonly title: string;
}

export function BankrollSection({
    children,
    headingId,
    info,
    isComputing = false,
    title,
}: BankrollSectionProperties) {
    return (
        <section aria-labelledby={headingId}>
            <ToolPanel
                info={info}
                isComputing={isComputing}
                title={title}
                titleId={headingId}
            >
                {children}
            </ToolPanel>
        </section>
    );
}
