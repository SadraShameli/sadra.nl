export enum DeviceSignal {
    Never = 'never',
    Offline = 'offline',
    Online = 'online',
}

interface ReportingDevice {
    readonly lastSentAt: Date | null;
    readonly registerIntervalSeconds: number;
}

const MISSED_REPORTS = 3;
const SHORTEST_SILENCE_MS = 10 * 60 * 1000;

export function deviceSignalAt(
    now: Date,
    { lastSentAt, registerIntervalSeconds }: ReportingDevice,
): DeviceSignal {
    if (lastSentAt === null) return DeviceSignal.Never;
    const allowedSilence = Math.max(
        SHORTEST_SILENCE_MS,
        MISSED_REPORTS * registerIntervalSeconds * 1000,
    );
    return now.getTime() - lastSentAt.getTime() > allowedSilence
        ? DeviceSignal.Offline
        : DeviceSignal.Online;
}
