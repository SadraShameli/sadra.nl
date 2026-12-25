'use client';

import { createContext } from 'react';

import { type NavEntryId } from './siteNavigation';

interface NavSelection {
    readonly activeId: NavEntryId;
    readonly select: (id: NavEntryId) => void;
}

export const NavSelectionContext = createContext<NavSelection | null>(null);
