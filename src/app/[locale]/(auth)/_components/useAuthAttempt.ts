'use client';

import { useState, useTransition } from 'react';

export interface AuthAttempt {
    readonly failure: null | string;
    readonly isPending: boolean;
    readonly refusals: number;
    readonly refuse: (failure: null | string) => void;
    readonly reset: () => void;
    readonly run: (action: () => Promise<null | string>) => void;
}

export function useAuthAttempt(): AuthAttempt {
    const [isPending, startTransition] = useTransition();
    const [failure, setFailure] = useState<null | string>(null);
    const [refusals, setRefusals] = useState(0);

    const refuse = (message: null | string) => {
        setFailure(message);
        setRefusals((count) => count + 1);
    };
    return {
        failure,
        isPending,
        refusals,
        refuse,
        reset: () => setFailure(null),
        run: (action) => {
            setFailure(null);
            startTransition(async () => {
                const message = await action();
                if (message !== null) refuse(message);
            });
        },
    };
}
