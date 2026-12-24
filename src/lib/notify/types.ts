export type EventType =
    | 'device_created'
    | 'location_created'
    | 'loudness_alert'
    | 'reading_created'
    | 'recording_created';

export const EVENT_TYPES: readonly EventType[] = [
    'device_created',
    'location_created',
    'loudness_alert',
    'reading_created',
    'recording_created',
] as const;
