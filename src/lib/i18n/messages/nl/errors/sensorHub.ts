import { type sensorHubErrorMessages } from '~/lib/i18n/messages/en/errors/sensorHub';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchSensorHubErrorMessages: Translated<
    typeof sensorHubErrorMessages
> = {
    deviceNotFound: 'Dit apparaat is niet gevonden. Herlaad de pagina.',
    deviceNotFoundById: 'Apparaat {id} is niet gevonden.',
    endBeforeStart: 'De einddatum mag niet voor de startdatum liggen',
    locationNotFound: 'Deze locatie is niet gevonden. Herlaad de pagina.',
    pickDevice: 'Kies een apparaat.',
    pickFile: 'Kies een bestand.',
    pickLocation: 'Kies een locatie.',
    pickSensor: 'Kies een sensor.',
    pickUnit: 'Kies een eenheid.',
    rangeTooLong:
        'Deze periode is te lang voor metingen per {granularity, select, day {dag} hour {uur} month {maand} raw {moment} other {week}}. Kies een kortere.',
    sensorNotOnDevice: 'Sensor {id} is niet ingesteld voor {device}',
    unitExists: 'De eenheid “{unit}” bestaat al',
    unitInUse:
        'De eenheid “{unit}” wordt gebruikt door {count, plural, one {# sensor} other {# sensoren}} en blijft dus staan',
    unitNotFound: 'Deze eenheid is niet gevonden. Herlaad de pagina.',
    unitUnknown: 'De eenheid “{unit}” is niet bekend',
    wavUnreadable:
        'Deze opname kan niet worden gelezen. Het bestand is beschadigd of geen WAV-bestand.',
};
