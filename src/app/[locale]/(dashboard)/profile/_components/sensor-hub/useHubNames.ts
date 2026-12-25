import { useMemo } from 'react';

import { type RouterOutputs } from '~/trpc/react';

import { distinctNames } from './distinctNames';

type DeviceRow = RouterOutputs['device']['listAdmin'][number];
type LocationRow = RouterOutputs['location']['listAdmin'][number];

export function useDeviceNames(devices: readonly DeviceRow[] | undefined) {
    return useMemo(
        () => distinctNames(devices ?? [], (device) => device.device_id),
        [devices],
    );
}

export function useLocationNames(
    locations: readonly LocationRow[] | undefined,
) {
    return useMemo(
        () =>
            distinctNames(locations ?? [], (location) => location.location_id),
        [locations],
    );
}
