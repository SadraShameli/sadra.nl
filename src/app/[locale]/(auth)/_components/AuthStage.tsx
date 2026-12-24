'use client';

import { type ReactNode, useEffect, useState } from 'react';

const ARRIVAL_MS = 2200;

export function AuthStage({ children }: { readonly children: ReactNode }) {
    const [isArriving, setIsArriving] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setIsArriving(false), ARRIVAL_MS);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="app-auth" data-arriving={isArriving}>
            {children}
        </div>
    );
}
