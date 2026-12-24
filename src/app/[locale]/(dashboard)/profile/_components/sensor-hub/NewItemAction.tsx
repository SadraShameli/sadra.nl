'use client';

import { Plus } from 'lucide-react';

import { DashboardActions } from '~/components/dashboard';
import { Button } from '~/components/ui/button';
import { DialogTrigger } from '~/components/ui/dialog';

export function NewItemAction({ label }: { readonly label: string }) {
    return (
        <DashboardActions>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="size-4" />
                    {label}
                </Button>
            </DialogTrigger>
        </DashboardActions>
    );
}
