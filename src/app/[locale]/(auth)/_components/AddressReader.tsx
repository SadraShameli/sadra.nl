'use client';

import { Suspense, use, useEffectEvent, useLayoutEffect } from 'react';

interface AddressReaderProperties<TValue> {
    readonly onRead: (value: TValue) => void;
    readonly value: Promise<TValue>;
}

export function AddressReader<TValue>(
    properties: AddressReaderProperties<TValue>,
) {
    return (
        <Suspense fallback={null}>
            <ResolvedAddress {...properties} />
        </Suspense>
    );
}

function ResolvedAddress<TValue>({
    onRead,
    value,
}: AddressReaderProperties<TValue>) {
    const resolved = use(value);
    const report = useEffectEvent(onRead);
    useLayoutEffect(() => {
        report(resolved);
    }, [resolved]);
    return null;
}
