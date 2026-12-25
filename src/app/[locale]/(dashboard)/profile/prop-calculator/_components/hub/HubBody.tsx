'use client';

import { lazy, Suspense, useState } from 'react';

import { HubToolCards } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/HubToolCards';
import { type SetupChecklistCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { HubAccountsTeaser } from './HubAccountsTeaser';
import { HubRecentTools } from './HubRecentTools';

const HubSetup = lazy(() => import('./HubSetup'));

export function HubBody() {
    const [setup, setSetup] = useState<null | SetupChecklistCardModel>(null);
    return (
        <div className="flex flex-col gap-6">
            <HubAccountsTeaser onSetupChange={setSetup} />
            <HubToolCards />
            <HubRecentTools />
            {setup !== null && !setup.isComplete && (
                <Suspense fallback={null}>
                    <HubSetup model={setup} />
                </Suspense>
            )}
        </div>
    );
}
