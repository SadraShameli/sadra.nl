import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

interface NamedRecording {
    readonly created_at: Date;
    readonly file_name: string;
}

const FILE_ENDING = '.wav';
const AUTOMATIC_NAME = /^[A-Z][a-z]{2} \d{1,2}, \d+ - \d{2}\.\d{2}\.wav$/u;

export function isAutomaticRecordingName(fileName: string): boolean {
    return AUTOMATIC_NAME.test(fileName);
}

export function recordingFileName(name: string): string {
    return `${recordingName(name)}${FILE_ENDING}`;
}

export function recordingName(fileName: string): string {
    return fileName.toLowerCase().endsWith(FILE_ENDING)
        ? fileName.slice(0, -FILE_ENDING.length)
        : fileName;
}

export function recordingTitle(
    format: LocaleFormat,
    { created_at, file_name }: NamedRecording,
    device?: string,
): string {
    if (!isAutomaticRecordingName(file_name)) return recordingName(file_name);
    const recordedAt = format.dateTime(created_at);
    return device === undefined ? recordedAt : `${device} · ${recordedAt}`;
}
