import { type sensorHubErrorMessages } from '~/lib/i18n/messages/en/errors/sensorHub';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchSensorHubErrorMessages: Translated<
    typeof sensorHubErrorMessages
> = {
    deviceNotFound: 'Apparaat niet gevonden',
    deviceNotFoundById: 'Apparaat {id} niet gevonden',
    endBeforeStart: 'De einddatum mag niet voor de startdatum liggen',
    locationNotFound: 'Locatie niet gevonden',
    pickDevice: 'Kies een apparaat.',
    pickLocation: 'Kies een locatie.',
    pickSensor: 'Kies een sensor.',
    rangeTooLong:
        'De periode is te lang voor metingen {granularity, select, day {per dag} hour {per uur} month {per maand} raw {in ruwe vorm} other {per week}}',
    sensorNotOnDevice: 'Sensor-id {id} is niet ingesteld voor {device}',
    unitExists: 'Eenheid "{unit}" bestaat al',
    unitInUse:
        'Eenheid "{unit}" wordt gebruikt door {count, plural, one {# sensor} other {# sensoren}}',
    unitNotFound: 'Eenheid niet gevonden',
    unitUnknown: 'Onbekende eenheid "{unit}"',
    wavUnreadable:
        'De WAV-header kan niet worden gelezen; het bestand is mogelijk beschadigd of geen PCM-WAV.',
};
