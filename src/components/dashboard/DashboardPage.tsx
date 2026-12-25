'use client';

import { createContext, type ReactNode, useContext, useState } from 'react';
import { createPortal } from 'react-dom';

import { PageHeader, type PageHeaderBackLink } from '~/components/PageHeader';
import { useIsClient } from '~/components/useIsClient';

const ActionsSlotContext = createContext<HTMLElement | null>(null);

export function DashboardActions({
    children,
}: {
    readonly children: ReactNode;
}) {
    const slot = useContext(ActionsSlotContext);
    const isClient = useIsClient();
    return slot === null || !isClient ? null : createPortal(children, slot);
}

export function DashboardPage({
    actions,
    areActionsBesideTitle,
    backLink,
    children,
    description,
    meta,
    title,
}: {
    readonly actions?: ReactNode;
    readonly areActionsBesideTitle?: boolean;
    readonly backLink?: PageHeaderBackLink;
    readonly children: ReactNode;
    readonly description: ReactNode;
    readonly meta?: ReactNode;
    readonly title: ReactNode;
}) {
    const [slot, setSlot] = useState<HTMLElement | null>(null);
    return (
        <ActionsSlotContext value={slot}>
            <PageHeader
                actions={actions}
                actionsReference={setSlot}
                areActionsBesideTitle={areActionsBesideTitle}
                backLink={backLink}
                lead={description}
                meta={meta}
                title={title}
            />
            {children}
        </ActionsSlotContext>
    );
}
