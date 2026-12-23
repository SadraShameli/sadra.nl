'use client';

import {
    type PageTab,
    PageTabsVariant,
    UrlPageTabs,
} from '~/components/PageTabs';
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

const SENSOR_HUB_TABS: readonly PageTab<SensorHubTabId>[] = [
    {
        content: <LocationsPanel />,
        label: 'Locations',
        value: SensorHubTabId.Locations,
    },
    {
        content: <DevicesPanel />,
        label: 'Devices',
        value: SensorHubTabId.Devices,
    },
    {
        content: <SensorsPanel />,
        label: 'Sensors',
        value: SensorHubTabId.Sensors,
    },
    {
        content: <ReadingsPanel />,
        label: 'Readings',
        value: SensorHubTabId.Readings,
    },
    {
        content: <RecordingsPanel />,
        label: 'Recordings',
        value: SensorHubTabId.Recordings,
    },
    {
        content: <SubscriptionsPanel />,
        label: 'Subscriptions',
        value: SensorHubTabId.Subscriptions,
    },
];

export function SensorHubTab() {
    return (
        <UrlPageTabs
            className="app-profile__sensor-hub"
            defaultValue={DEFAULT_SENSOR_HUB_TAB}
            searchParameter={SENSOR_HUB_TAB_PARAMETER}
            tabs={SENSOR_HUB_TABS}
            variant={PageTabsVariant.Underlined}
        />
    );
}
