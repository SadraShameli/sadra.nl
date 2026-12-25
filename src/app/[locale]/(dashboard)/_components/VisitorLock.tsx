'use client';

import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { createContext, Suspense, use } from 'react';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import { isPrivatePath } from '~/lib/site/privateRoutes';

import { type DashboardUser } from './DashboardUser';

const NO_USER = Promise.resolve(null);

export const DashboardUserContext =
    createContext<Promise<DashboardUser | null>>(NO_USER);

export function VisitorLock({ href }: { readonly href: AppRoute }) {
    return isPrivatePath(href) ? (
        <Suspense fallback={null}>
            <LockForVisitor />
        </Suspense>
    ) : null;
}

function LockForVisitor() {
    const t = useTranslations('profile.shell');
    return use(use(DashboardUserContext)) === null ? (
        <span className="ml-auto flex shrink-0 items-center text-ink-muted group-data-[collapsible=icon]:hidden">
            <Lock aria-hidden className="size-3.5!" />
            <span className="sr-only">{t('needsLogin')}</span>
        </span>
    ) : null;
}
