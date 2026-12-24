import { type PublicDevice, type ReadingsPeriod } from '~/lib/schemas/sensor';
import { type sensor } from '~/server/db/schemas/iot';

export type GetDeviceProperties = PublicDevice & {
    sensors: number[];
};

export interface GetReadingsRecord {
    highest: number;
    is_truncated: boolean;
    latestReading: ReadingRecord;
    lowest: number;
    period: ReadingsPeriod;
    readings: ReadingRecord[];
    sensor: typeof sensor.$inferSelect;
}

export interface ReadingRecord {
    at: number;
    value: number;
}

export interface Result<DataType> {
    data?: DataType;
    error?: unknown;
    status?: number;
}
