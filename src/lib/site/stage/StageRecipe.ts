import { type MarketStatus } from '~/lib/site/NyseBell';

import { type SensorDisplayLine } from './sensor/SensorDisplay';

export enum StageKind {
    Drive = 'drive',
    Headphone = 'headphone',
    Sensor = 'sensor',
    Watch = 'watch',
}

export interface DriveContent {
    readonly bookTitle: string;
    readonly font: string;
    readonly monoFont: string;
    readonly reading: SensorDisplayLine;
    readonly shopName: string;
    readonly stops: number;
    readonly title: Readonly<Record<'before' | 'emphasis', string>>;
}

export interface SensorContent {
    readonly font: string;
    readonly lines: readonly SensorDisplayLine[];
}

export type StageRecipe = (
    | { readonly content: DriveContent; readonly kind: StageKind.Drive }
    | { readonly content: SensorContent; readonly kind: StageKind.Sensor }
    | { readonly content: WatchContent; readonly kind: StageKind.Watch }
    | { readonly kind: StageKind.Headphone }
) & { readonly fonts: readonly string[] };

export interface WatchContent {
    readonly mono: string;
    readonly serif: string;
    readonly status: Readonly<Record<MarketStatus, string>>;
}
