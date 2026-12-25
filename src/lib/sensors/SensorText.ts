import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';

enum SensorKind {
    AirPressure = 'airPressure',
    Altitude = 'altitude',
    GasResistance = 'gasResistance',
    Humidity = 'humidity',
    Loudness = 'loudness',
    Recording = 'recording',
    Rpm = 'rpm',
    Temperature = 'temperature',
}

export interface SensorText {
    readonly nameOf: (name: string) => string;
    readonly numberOf: (value: number, unit: string) => string;
    readonly smallestStepOf: (unit: string) => number;
    readonly unitOf: (unit: string) => string;
    readonly valueOf: (value: number, unit?: string) => string;
}

interface UnitText {
    readonly fractionDigits: number;
    readonly symbol: string;
}

const KIND_BY_STORED_NAME: ReadonlyMap<string, SensorKind> = new Map([
    ['Air Pressure', SensorKind.AirPressure],
    ['Altitude', SensorKind.Altitude],
    ['Gas Resistance', SensorKind.GasResistance],
    ['Humidity', SensorKind.Humidity],
    ['Loudness', SensorKind.Loudness],
    ['Recording', SensorKind.Recording],
    ['RPM', SensorKind.Rpm],
    ['Temperature', SensorKind.Temperature],
]);

const TEXT_BY_STORED_UNIT: ReadonlyMap<string, UnitText> = new Map([
    ['%', { fractionDigits: 1, symbol: '%' }],
    ['°C', { fractionDigits: 1, symbol: '°C' }],
    ['dB', { fractionDigits: 1, symbol: 'dB' }],
    ['hPa', { fractionDigits: 1, symbol: 'hPa' }],
    ['m', { fractionDigits: 1, symbol: 'm' }],
    ['Ohms', { fractionDigits: 0, symbol: 'Ω' }],
    ['rpm', { fractionDigits: 0, symbol: 'rpm' }],
    ['Ω', { fractionDigits: 0, symbol: 'Ω' }],
]);

const OTHER_FRACTION_DIGITS = 2;

export function sensorTextOf({
    format,
    t,
}: TextContext<'sensorHub.sensors'>): SensorText {
    return {
        nameOf: (name) => {
            const kind = KIND_BY_STORED_NAME.get(name);
            return kind === undefined ? name : t(`builtInName.${kind}`);
        },
        numberOf: (value, unit) => numberText(format, value, unit),
        smallestStepOf: (unit) => 10 ** -fractionDigitsOf(unit),
        unitOf,
        valueOf: (value, unit = '') => {
            const text = numberText(format, value, unit);
            return unit === '' ? text : format.withUnit(text, unitOf(unit));
        },
    };
}

function fractionDigitsOf(unit: string): number {
    return (
        TEXT_BY_STORED_UNIT.get(unit)?.fractionDigits ?? OTHER_FRACTION_DIGITS
    );
}

function numberText(format: LocaleFormat, value: number, unit: string): string {
    return format.number(value, fractionDigitsOf(unit));
}

function unitOf(unit: string): string {
    return TEXT_BY_STORED_UNIT.get(unit)?.symbol ?? unit;
}
