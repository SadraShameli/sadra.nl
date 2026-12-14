'use client';

import { useState } from 'react';

export function useIntentPrefetch() {
    const [active, setActive] = useState(false);
    const activate = () => setActive(true);
    return {
        onFocus: activate,
        onPointerEnter: activate,
        onTouchStart: activate,
        prefetch: active ? null : false,
    } as const;
}
