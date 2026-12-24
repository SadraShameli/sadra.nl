'use client';

import { createContext } from 'react';

import { type NavEntryId, type NavLink } from './siteNavigation';

interface NavSelection {
    readonly activeId: NavEntryId;
    readonly overview: NavLink | undefined;
    readonly select: (id: NavEntryId) => void;
}

export const NavSelectionContext = createContext<NavSelection | null>(null);
