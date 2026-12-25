import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { textIn } from '~/lib/i18n/textIn';
import {
    recordingFileName,
    recordingName,
    recordingTitle,
} from '~/lib/sensors/recordingTitle';
import { sensorTextOf } from '~/lib/sensors/SensorText';

const dutch = sensorTextOf(textIn(Locale.Dutch, 'sensorHub.sensors'));
const english = sensorTextOf(textIn(Locale.English, 'sensorHub.sensors'));

describe('sensor texts', () => {
    it('names the built-in sensors in the language of the reader', () => {
        expect(dutch.nameOf('Air Pressure')).toBe('Luchtdruk');
        expect(english.nameOf('Air Pressure')).toBe('Air pressure');
    });

    it('keeps the name of a sensor somebody added', () => {
        expect(dutch.nameOf('Greenhouse')).toBe('Greenhouse');
    });

    it('writes a value with its unit, a thousands sign and no needless decimals', () => {
        expect(english.valueOf(1012.194, 'hPa')).toBe('1,012.2 hPa');
        expect(dutch.valueOf(1012.194, 'hPa')).toBe('1.012,2 hPa');
        expect(english.valueOf(56, '%')).toBe('56%');
        expect(english.valueOf(48_211.4, 'Ohms')).toBe('48,211 Ω');
        expect(english.valueOf(2.345)).toBe('2.35');
    });

    it('writes a resistance the same way under its old and its new unit', () => {
        expect(english.unitOf('Ohms')).toBe('Ω');
        expect(english.valueOf(48_211.4, 'Ω')).toBe(
            english.valueOf(48_211.4, 'Ohms'),
        );
    });
});

describe('recordingTitle', () => {
    const created_at = new Date(2026, 11, 24, 15, 56);

    it('names an automatic recording by its device and time', () => {
        const recording = { created_at, file_name: 'Dec 24, 2026 - 15.56.wav' };
        expect(
            recordingTitle(localeFormat(Locale.Dutch), recording, 'Keuken'),
        ).toBe('Keuken · 24 dec 2026, 15:56');
        expect(recordingTitle(localeFormat(Locale.English), recording)).toBe(
            '24 Dec 2026, 15:56',
        );
    });

    it('keeps the name somebody gave a recording', () => {
        expect(
            recordingTitle(
                localeFormat(Locale.English),
                { created_at, file_name: 'Door bell' },
                'Kitchen',
            ),
        ).toBe('Door bell');
    });

    it('shows a name without the file ending, and saves a file with it', () => {
        expect(recordingName('Door bell.WAV')).toBe('Door bell');
        expect(recordingName('Door bell')).toBe('Door bell');
        expect(recordingFileName('Door bell')).toBe('Door bell.wav');
        expect(recordingFileName('Door bell.wav')).toBe('Door bell.wav');
    });
});
