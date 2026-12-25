export const sensorHubErrorMessages = {
    deviceNotFound: 'This device was not found. Reload the page.',
    deviceNotFoundById: 'Device {id} was not found.',
    endBeforeStart: 'The end date must not be before the start date',
    locationNotFound: 'This location was not found. Reload the page.',
    pickDevice: 'Choose a device.',
    pickFile: 'Choose a file.',
    pickLocation: 'Choose a location.',
    pickSensor: 'Choose a sensor.',
    pickUnit: 'Choose a unit.',
    rangeTooLong:
        'This period is too long for readings per {granularity, select, day {day} hour {hour} month {month} raw {moment} other {week}}. Choose a shorter one.',
    sensorNotOnDevice: 'Sensor {id} is not set up for {device}',
    unitExists: 'The unit “{unit}” already exists',
    unitInUse:
        'The unit “{unit}” is used by {count, plural, one {# sensor} other {# sensors}}, so it stays',
    unitNotFound: 'This unit was not found. Reload the page.',
    unitUnknown: 'The unit “{unit}” is not known',
    wavUnreadable:
        'This recording cannot be read. The file is damaged or not a WAV file.',
} as const;
