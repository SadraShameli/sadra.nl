import { useEffect, useState } from 'react';

const SETTLES_AFTER_MS = 400;

export function useSettledValue<TValue>(value: TValue): TValue {
    const [settled, setSettled] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setSettled(value), SETTLES_AFTER_MS);
        return () => clearTimeout(timer);
    }, [value]);
    return settled;
}
