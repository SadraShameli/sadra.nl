'use client';

import { useEffect, useState } from 'react';

import { Padlock } from '~/components/objects';

const REFUSAL_DELAY_MS = 1150;

export function RefusedPadlock() {
    const [refusals, setRefusals] = useState(0);

    useEffect(() => {
        const timer = setTimeout(
            () => setRefusals((count) => count + 1),
            REFUSAL_DELAY_MS,
        );
        return () => clearTimeout(timer);
    }, []);

    return <Padlock refusals={refusals} />;
}
