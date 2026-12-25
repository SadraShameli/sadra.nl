export const sensorHubErrorMessages = {
    deviceNotFound: 'Device not found',
    deviceNotFoundById: 'Device {id} not found',
    endBeforeStart: 'The end date must not be before the start date',
    locationNotFound: 'Location not found',
    pickDevice: 'Choose a device.',
    pickLocation: 'Choose a location.',
    pickSensor: 'Choose a sensor.',
    rangeTooLong:
        'The date range is too long for {granularity, select, day {day} hour {hour} month {month} raw {raw} other {week}} granularity',
    sensorNotOnDevice: 'Sensor id {id} is not set up for {device}',
    unitExists: 'Unit "{unit}" already exists',
    unitInUse:
        'Unit "{unit}" is used by {count, plural, one {# sensor} other {# sensors}}',
    unitNotFound: 'Unit not found',
    unitUnknown: 'Unknown unit "{unit}"',
    wavUnreadable:
        'Could not read WAV header; the file may be corrupted or not a PCM WAV.',
} as const;
