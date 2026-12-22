import { type UrlObject } from 'node:url';

import { routes } from './routes';
import { CHAPTER_MINUTES, OPENING_MINUTE } from './SessionClock';

export enum HomeSectionId {
    About = 'about',
    Portfolio = 'portfolio',
    Readings = 'readings',
    Recordings = 'recordings',
    SensorHub = 'sensor-hub',
    Tools = 'tools',
}

export interface HomeSection {
    readonly eyebrow: string;
    readonly id: HomeSectionId;
    readonly indexLabel: string;
    readonly navLabel: string;
    readonly number: string;
    readonly sessionMinute: number;
}

export const HOME_SECTIONS: readonly HomeSection[] = [
    {
        eyebrow: 'Toolkit',
        id: HomeSectionId.Tools,
        indexLabel: 'Tools',
        navLabel: 'Tools',
        number: '01',
        sessionMinute: OPENING_MINUTE,
    },
    {
        eyebrow: 'Portfolio',
        id: HomeSectionId.Portfolio,
        indexLabel: 'Portfolio',
        navLabel: 'Portfolio',
        number: '02',
        sessionMinute: OPENING_MINUTE + 1 * CHAPTER_MINUTES,
    },
    {
        eyebrow: 'Hardware',
        id: HomeSectionId.SensorHub,
        indexLabel: 'Sensor Hub',
        navLabel: 'Sensor Hub',
        number: '03',
        sessionMinute: OPENING_MINUTE + 2 * CHAPTER_MINUTES,
    },
    {
        eyebrow: 'Data',
        id: HomeSectionId.Readings,
        indexLabel: 'Live readings',
        navLabel: 'Readings',
        number: '04',
        sessionMinute: OPENING_MINUTE + 3 * CHAPTER_MINUTES,
    },
    {
        eyebrow: 'Audio',
        id: HomeSectionId.Recordings,
        indexLabel: 'Recordings',
        navLabel: 'Recordings',
        number: '05',
        sessionMinute: OPENING_MINUTE + 4 * CHAPTER_MINUTES,
    },
    {
        eyebrow: 'Off the clock',
        id: HomeSectionId.About,
        indexLabel: 'About',
        navLabel: 'About',
        number: '06',
        sessionMinute: OPENING_MINUTE + 5 * CHAPTER_MINUTES,
    },
];

export const FOOTER_SECTION_NUMBER = '07';

export class UnknownHomeSectionError extends Error {
    constructor(id: string) {
        super(`No homepage section is registered for "${id}"`);
        this.name = 'UnknownHomeSectionError';
    }
}

export function homeSection(id: HomeSectionId): HomeSection {
    const section = HOME_SECTIONS.find((entry) => entry.id === id);
    if (section === undefined) throw new UnknownHomeSectionError(id);
    return section;
}

export function homeSectionHref(id: HomeSectionId): UrlObject {
    return { hash: id, pathname: routes.home };
}
