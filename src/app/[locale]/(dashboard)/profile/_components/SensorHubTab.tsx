'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import {
    type PageTab,
    PendingUrlPageTabs,
    UrlPageTabs,
} from '~/components/PageTabs';
import { PendingPage } from '~/components/PendingPage';
import { Card, CardContent } from '~/components/ui/card';
import {
    DEFAULT_SENSOR_HUB_TAB,
    SENSOR_HUB_TAB_PARAMETER,
    SensorHubTabId,
} from '~/lib/site/sensorHubTab';

import { DevicesPanel } from './sensor-hub/DevicesPanel';
import { LocationsPanel } from './sensor-hub/LocationsPanel';
import { ReadingsPanel } from './sensor-hub/ReadingsPanel';
import { RecordingsPanel } from './sensor-hub/RecordingsPanel';
import { SensorsPanel } from './sensor-hub/SensorsPanel';
import { SubscriptionsPanel } from './sensor-hub/SubscriptionsPanel';

const PANELS: Readonly<Record<SensorHubTabId, ReactNode>> = {
    [SensorHubTabId.Devices]: <DevicesPanel />,
    [SensorHubTabId.Locations]: <LocationsPanel />,
    [SensorHubTabId.Readings]: <ReadingsPanel />,
    [SensorHubTabId.Recordings]: <RecordingsPanel />,
    [SensorHubTabId.Sensors]: <SensorsPanel />,
    [SensorHubTabId.Subscriptions]: <SubscriptionsPanel />,
};

const TAB_ORDER: readonly SensorHubTabId[] = [
    SensorHubTabId.Locations,
    SensorHubTabId.Devices,
    SensorHubTabId.Sensors,
    SensorHubTabId.Readings,
    SensorHubTabId.Recordings,
    SensorHubTabId.Subscriptions,
];

export function PendingSensorHub() {
    const tabs = useSensorHubTabs();
    return (
        <PendingPage>
            <PendingUrlPageTabs
                className="app-profile__sensor-hub"
                defaultValue={DEFAULT_SENSOR_HUB_TAB}
                searchParameter={SENSOR_HUB_TAB_PARAMETER}
                tabs={tabs}
            />
        </PendingPage>
    );
}

export function SensorHubTab() {
    const tabs = useSensorHubTabs();
    return (
        <UrlPageTabs
            className="app-profile__sensor-hub"
            defaultValue={DEFAULT_SENSOR_HUB_TAB}
            searchParameter={SENSOR_HUB_TAB_PARAMETER}
            tabs={tabs}
        />
    );
}

function useSensorHubTabs(): readonly PageTab<SensorHubTabId>[] {
    const t = useTranslations('sensorHub.tabs');
    return TAB_ORDER.map((tab) => ({
        content: (
            <Card>
                <CardContent>{PANELS[tab]}</CardContent>
            </Card>
        ),
        label: t(tab),
        value: tab,
    }));
}
