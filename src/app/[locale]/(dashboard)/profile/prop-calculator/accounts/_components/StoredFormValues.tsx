'use client';

import { createContext, type ReactNode, use } from 'react';

import { SelectValue } from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';

const AreStoredValuesPending = createContext(false);

export function StoredFormValues({
    children,
    isPending,
}: {
    readonly children: ReactNode;
    readonly isPending: boolean;
}) {
    return (
        <AreStoredValuesPending value={isPending}>
            {children}
        </AreStoredValuesPending>
    );
}

export function StoredSelectValue({
    children,
    placeholder,
}: {
    readonly children: ReactNode;
    readonly placeholder?: string;
}) {
    return useAreStoredValuesPending() ? (
        <SkeletonText className="w-32" />
    ) : (
        <SelectValue placeholder={placeholder}>{children}</SelectValue>
    );
}

export function useAreStoredValuesPending(): boolean {
    return use(AreStoredValuesPending);
}
