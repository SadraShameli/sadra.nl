'use client';

import {
    createContext,
    type ReactNode,
    use,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react';

export const OUTDATED_CLASS = 'opacity-50';

interface InvalidInputs {
    readonly hasInvalid: boolean;
    readonly report: (id: string, isInvalid: boolean) => void;
}

const InvalidInputsContext = createContext<InvalidInputs | null>(null);

export function InvalidInputsProvider({
    children,
}: {
    readonly children: ReactNode;
}) {
    const [invalid, setInvalid] = useState<readonly string[]>([]);
    const report = useCallback((id: string, isInvalid: boolean) => {
        setInvalid((current) => {
            if (current.includes(id) === isInvalid) return current;
            return isInvalid
                ? [...current, id]
                : current.filter((entry) => entry !== id);
        });
    }, []);
    const hasInvalid = invalid.length > 0;
    const value = useMemo(() => ({ hasInvalid, report }), [hasInvalid, report]);
    return (
        <InvalidInputsContext value={value}>{children}</InvalidInputsContext>
    );
}

export function useHasInvalidInput(): boolean {
    return use(InvalidInputsContext)?.hasInvalid ?? false;
}

export function useReportInvalidInput(id: string, isInvalid: boolean): void {
    const report = use(InvalidInputsContext)?.report;
    useEffect(() => {
        if (report === undefined || !isInvalid) return;
        report(id, true);
        return () => report(id, false);
    }, [id, isInvalid, report]);
}
