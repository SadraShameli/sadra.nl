'use client';

import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';

import { type SensorText, sensorTextOf } from './SensorText';

export function useSensorText(): SensorText {
    const { format, t } = useText('sensorHub.sensors');
    return useMemo(() => sensorTextOf({ format, t }), [format, t]);
}
