'use client';

import { Plus } from 'lucide-react';
import { type ReactNode } from 'react';

import { DashboardActions } from '~/components/dashboard';
import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import { DialogTrigger } from '~/components/ui/dialog';

export function NewItemAction({
    children,
    label,
}: {
    readonly children?: ReactNode;
    readonly label: string;
}) {
    const isPending = useIsPagePending();
    return (
        !isPending && (
            <DashboardActions>
                {children}
                <DialogTrigger asChild>
                    <Button>
                        <Plus className="size-4" />
                        {label}
                    </Button>
                </DialogTrigger>
            </DashboardActions>
        )
    );
}

export function NoItemAction() {
    return (
        <DashboardActions>
            <span aria-hidden className="h-10 md:hidden" />
        </DashboardActions>
    );
}
