'use client';

import { useTranslations } from 'next-intl';

import { LiftingSettingsForm } from '~/app/[locale]/(app)/profile/_components/LiftingSettingsForm';
import { type PageTab, PageTabs } from '~/components/PageTabs';
import { type RouterOutputs } from '~/trpc/react';

import { ExercisesManager } from './ExercisesManager';
import { ProgramsManager } from './ProgramsManager';
import { WorkoutsManager } from './WorkoutsManager';

type Settings = RouterOutputs['lifting']['settings']['get'];

const LiftingTab = {
    Exercises: 'exercises',
    Programs: 'programs',
    Settings: 'settings',
    Workouts: 'workouts',
} as const;

export function LiftingHub({ initialSettings }: { initialSettings: Settings }) {
    const t = useTranslations('profile.liftingTabs');
    type LiftingTab = (typeof LiftingTab)[keyof typeof LiftingTab];
    const tabs: readonly PageTab<LiftingTab>[] = [
        {
            content: <LiftingSettingsForm initial={initialSettings} />,
            label: t('settings'),
            value: LiftingTab.Settings,
        },
        {
            content: <ExercisesManager />,
            label: t('exercises'),
            value: LiftingTab.Exercises,
        },
        {
            content: <ProgramsManager />,
            label: t('programs'),
            value: LiftingTab.Programs,
        },
        {
            content: <WorkoutsManager />,
            label: t('workouts'),
            value: LiftingTab.Workouts,
        },
    ];
    return <PageTabs defaultValue={LiftingTab.Settings} tabs={tabs} />;
}
