import { type UrlObject } from 'node:url';

import { type MessageKey } from '~/lib/i18n/Translator';

import { routes } from './routes';

export enum HomeSectionId {
    About = 'about',
    Portfolio = 'portfolio',
    Readings = 'readings',
    Recordings = 'recordings',
    SensorHub = 'sensor-hub',
    Tools = 'tools',
}

export interface HomeSection {
    readonly id: HomeSectionId;
    readonly labelKey: MessageKey<'navigation'>;
}

export const HOME_SECTIONS: readonly HomeSection[] = [
    {
        id: HomeSectionId.Tools,
        labelKey: 'homeSections.tools',
    },
    {
        id: HomeSectionId.Portfolio,
        labelKey: 'homeSections.portfolio',
    },
    {
        id: HomeSectionId.SensorHub,
        labelKey: 'homeSections.sensorHub',
    },
    {
        id: HomeSectionId.Readings,
        labelKey: 'homeSections.readings',
    },
    {
        id: HomeSectionId.Recordings,
        labelKey: 'homeSections.recordings',
    },
    {
        id: HomeSectionId.About,
        labelKey: 'homeSections.about',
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
