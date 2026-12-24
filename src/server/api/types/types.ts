import { type Granularity, type PublicDevice } from '~/lib/schemas/sensor';
import { type sensor } from '~/server/db/schemas/iot';

export type GetDeviceProperties = PublicDevice & {
    sensors: number[];
};

export interface GetReadingsRecord {
    granularity: Granularity;
    highest: number;
    latestReading: ReadingRecord;
    lowest: number;
    period: number;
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
