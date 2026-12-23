import { routes, withQuery } from '~/lib/site/routes';

export enum SensorHubTabId {
    Devices = 'devices',
    Locations = 'locations',
    Readings = 'readings',
    Recordings = 'recordings',
    Sensors = 'sensors',
    Subscriptions = 'subscriptions',
}

export const SENSOR_HUB_TAB_PARAMETER = 'tab';

export const DEFAULT_SENSOR_HUB_TAB = SensorHubTabId.Locations;

export function sensorHubTabHref(tab: SensorHubTabId) {
    return withQuery(routes.profile.sensorHub, {
        [SENSOR_HUB_TAB_PARAMETER]: tab === DEFAULT_SENSOR_HUB_TAB ? null : tab,
    });
}
