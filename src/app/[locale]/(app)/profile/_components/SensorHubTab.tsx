'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { type PageTab, PageTabs } from '~/components/PageTabs';

import { DevicesPanel } from './sensor-hub/DevicesPanel';
import { LocationsPanel } from './sensor-hub/LocationsPanel';
import { ReadingsPanel } from './sensor-hub/ReadingsPanel';
import { RecordingsPanel } from './sensor-hub/RecordingsPanel';
import { SensorsPanel } from './sensor-hub/SensorsPanel';
import { SubscriptionsPanel } from './sensor-hub/SubscriptionsPanel';

const SensorHubSection = {
    Devices: 'devices',
    Locations: 'locations',
    Readings: 'readings',
    Recordings: 'recordings',
    Sensors: 'sensors',
    Subscriptions: 'subscriptions',
} as const;

type SensorHubSection =
    (typeof SensorHubSection)[keyof typeof SensorHubSection];

const PANELS: Readonly<Record<SensorHubSection, ReactNode>> = {
    [SensorHubSection.Devices]: <DevicesPanel />,
    [SensorHubSection.Locations]: <LocationsPanel />,
    [SensorHubSection.Readings]: <ReadingsPanel />,
    [SensorHubSection.Recordings]: <RecordingsPanel />,
    [SensorHubSection.Sensors]: <SensorsPanel />,
    [SensorHubSection.Subscriptions]: <SubscriptionsPanel />,
};

const SECTION_ORDER: readonly SensorHubSection[] = [
    SensorHubSection.Locations,
    SensorHubSection.Devices,
    SensorHubSection.Sensors,
    SensorHubSection.Readings,
    SensorHubSection.Recordings,
    SensorHubSection.Subscriptions,
];

export function SensorHubTab() {
    const t = useTranslations('sensorHub.tabs');
    const tabs: readonly PageTab<SensorHubSection>[] = SECTION_ORDER.map(
        (section) => ({
            content: PANELS[section],
            label: t(section),
            value: section,
        }),
    );
    return (
        <PageTabs
            className="app-profile__sensor-hub"
            defaultValue={SensorHubSection.Locations}
            tabs={tabs}
        />
    );
}
