import type { StaticImageData } from 'next/image';

import CoastalSunsetImage from '~/assets/images/gallery/coastal-sunset.jpg';
import EveningLoungeImage from '~/assets/images/gallery/evening-lounge.jpg';
import PorscheImage from '~/assets/images/gallery/porsche.jpg';
import RooftopTerraceImage from '~/assets/images/gallery/rooftop-terrace.jpg';
import SetupImage from '~/assets/images/gallery/setup.jpg';
import SpainChurchImage from '~/assets/images/gallery/spain-church.jpg';
import SpainPoolImage from '~/assets/images/gallery/spain-pool.jpg';
import SunnyBenchImage from '~/assets/images/gallery/sunny-bench.jpg';
import IranBookPreviewImage from '~/assets/images/portfolio/iran-book.webp';
import MinoMarktPreviewImage from '~/assets/images/portfolio/mino-markt.webp';
import ShiftPilotPreviewImage from '~/assets/images/portfolio/shift-pilot.webp';
import TradingBotPreviewImage from '~/assets/images/portfolio/trading-bot.webp';
import ProjectAIImage from '~/assets/images/projectai.jpg';
import SensorHubImage from '~/assets/images/units.jpg';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { type MessageKey, type TextContext } from '~/lib/i18n/Translator';

import { FeaturedProjectId } from './featuredProject';
import { HomeSectionId } from './homeSections';
import { routes } from './routes';

export enum HeroMode {
    Engineer = 'engineer',
    Trader = 'trader',
}

export enum PhotoId {
    Church = 'church',
    Coast = 'coast',
    Desk = 'desk',
    Evening = 'evening',
    Garage = 'garage',
    Outdoors = 'outdoors',
    Pool = 'pool',
    Rooftop = 'rooftop',
}

export enum SensorMetric {
    Humidity = 'humidity',
    Loudness = 'loudness',
    Temperature = 'temperature',
}

export enum ToolTicker {
    Checklist = '$CHKL',
    Lifting = '$LIFT',
    PropCalculator = '$PROP',
}

export interface EmphasisHeading {
    readonly before: string;
    readonly emphasis: string;
    readonly stacked?: boolean;
}

export type ExternalUrl = `https://${string}`;

export interface FeaturedPortfolioProject {
    readonly id: FeaturedProjectId;
    readonly image: StaticImageData;
    readonly lineKey: MessageKey<'navigation'>;
    readonly section?: HomeSectionId;
    readonly titleKey: MessageKey<'navigation'>;
    readonly url?: ExternalUrl;
}

export interface GalleryPhoto {
    readonly id: PhotoId;
    readonly image: StaticImageData;
    readonly placeKey?: 'places.spain';
}

export interface LoopingVideo {
    readonly poster: string;
    readonly src: string;
}

export interface SensorMetricUnit {
    readonly metric: SensorMetric;
    readonly unit: string;
}

export interface SiteTool {
    readonly descriptionKey: MessageKey<'navigation'>;
    readonly href: AppRoute;
    readonly shortTitleKey: MessageKey<'navigation'>;
    readonly ticker: ToolTicker;
    readonly titleKey: MessageKey<'navigation'>;
}

export type SocialProfile = {
    platform: string;
    title: string;
    url: ExternalUrl;
};

type HomepageData = {
    readonly about: {
        readonly gallery: readonly GalleryPhoto[];
        readonly spotifyTrackId: string;
    };
    readonly recordings: {
        readonly decorVideo: LoopingVideo;
    };
    readonly sensorHub: {
        readonly metrics: readonly SensorMetricUnit[];
        readonly video: LoopingVideo;
    };
};

type SiteData = {
    email: string;
    manifest: SiteManifest;
    metaTitle: string;
    profiles: SocialProfile[];
    socialLinks: SocialProfile[];
};

type SiteManifest = {
    name: string;
    shortName: string;
};

export const GITHUB_PROFILE_URL = 'https://github.com/SadraShameli';
const SITE_OWNER_NAME = 'Sadra Shameli';

export const siteContent: SiteData = {
    email: 'sadra.shameli1@gmail.com',
    manifest: {
        name: SITE_OWNER_NAME,
        shortName: 'Sadra',
    },
    metaTitle: SITE_OWNER_NAME,
    profiles: [
        {
            platform: 'youtube',
            title: 'Youtube',
            url: 'https://youtube.com/@sadrashameli',
        },
        {
            platform: 'github',
            title: 'Github',
            url: GITHUB_PROFILE_URL,
        },
        {
            platform: 'whatsapp',
            title: 'WhatsApp',
            url: 'https://wa.me/+31685156033',
        },
        {
            platform: 'instagram',
            title: 'Instagram',
            url: 'https://www.instagram.com/sadra_shml/',
        },
    ],
    socialLinks: [
        {
            platform: 'instagram',
            title: 'Instagram',
            url: 'https://www.instagram.com/sadra_shml/',
        },
        {
            platform: 'youtube',
            title: 'YouTube',
            url: 'https://youtube.com/@sadrashameli',
        },
    ],
};

class UnknownSiteToolError extends Error {
    constructor(ticker: ToolTicker) {
        super(`No site tool is registered for ${ticker}`);
        this.name = 'UnknownSiteToolError';
    }
}

export function siteTool(ticker: ToolTicker): SiteTool {
    const tool = siteTools.find((entry) => entry.ticker === ticker);
    if (tool === undefined) throw new UnknownSiteToolError(ticker);
    return tool;
}

export function siteToolTitle(
    { t }: Pick<TextContext<'navigation'>, 't'>,
    ticker: ToolTicker,
): string {
    return t(siteTool(ticker).titleKey);
}

export const siteTools: readonly SiteTool[] = [
    {
        descriptionKey: 'siteTools.propCalculator.description',
        href: routes.propCalculator.index,
        shortTitleKey: 'siteTools.propCalculator.shortTitle',
        ticker: ToolTicker.PropCalculator,
        titleKey: 'siteTools.propCalculator.title',
    },
    {
        descriptionKey: 'siteTools.checklist.description',
        href: routes.tradeChecklist.index,
        shortTitleKey: 'siteTools.checklist.shortTitle',
        ticker: ToolTicker.Checklist,
        titleKey: 'siteTools.checklist.title',
    },
    {
        descriptionKey: 'siteTools.lifting.description',
        href: routes.lifting.index,
        shortTitleKey: 'siteTools.lifting.shortTitle',
        ticker: ToolTicker.Lifting,
        titleKey: 'siteTools.lifting.title',
    },
];

export const homepageContent: HomepageData = {
    about: {
        gallery: [
            { id: PhotoId.Outdoors, image: SunnyBenchImage },
            { id: PhotoId.Rooftop, image: RooftopTerraceImage },
            { id: PhotoId.Coast, image: CoastalSunsetImage },
            { id: PhotoId.Evening, image: EveningLoungeImage },
            {
                id: PhotoId.Pool,
                image: SpainPoolImage,
                placeKey: 'places.spain',
            },
            {
                id: PhotoId.Church,
                image: SpainChurchImage,
                placeKey: 'places.spain',
            },
            { id: PhotoId.Garage, image: PorscheImage },
            { id: PhotoId.Desk, image: SetupImage },
        ],
        spotifyTrackId: '0BxE4FqsDD1Ot4YuBXwAPp',
    },
    recordings: {
        decorVideo: {
            poster: '/headphone-poster.webp',
            src: '/headphone.mp4',
        },
    },
    sensorHub: {
        metrics: [
            { metric: SensorMetric.Temperature, unit: '°C' },
            { metric: SensorMetric.Humidity, unit: '%RH' },
            { metric: SensorMetric.Loudness, unit: 'dB' },
        ],
        video: {
            poster: '/sensorUnit-poster.webp',
            src: '/sensorUnit.mp4',
        },
    },
};

export const featuredPortfolioProjects: readonly [
    FeaturedPortfolioProject,
    ...FeaturedPortfolioProject[],
] = [
    {
        id: FeaturedProjectId.TradingBot,
        image: TradingBotPreviewImage,
        lineKey: 'projectLines.tradingBot',
        titleKey: 'projects.tradingBot',
        url: 'https://tradingbot.sadra.nl',
    },
    {
        id: FeaturedProjectId.SensorHub,
        image: SensorHubImage,
        lineKey: 'projectLines.sensorHub',
        section: HomeSectionId.SensorHub,
        titleKey: 'projects.sensorHub',
    },
    {
        id: FeaturedProjectId.ProjectAI,
        image: ProjectAIImage,
        lineKey: 'projectLines.projectAi',
        titleKey: 'projects.projectAi',
    },
    {
        id: FeaturedProjectId.MinoMarkt,
        image: MinoMarktPreviewImage,
        lineKey: 'projectLines.minoMarkt',
        titleKey: 'projects.minoMarkt',
    },
    {
        id: FeaturedProjectId.ShiftPilot,
        image: ShiftPilotPreviewImage,
        lineKey: 'projectLines.shiftPilot',
        titleKey: 'projects.shiftPilot',
        url: 'https://shiftpilot.sadra.nl',
    },
    {
        id: FeaturedProjectId.IranBook,
        image: IranBookPreviewImage,
        lineKey: 'projectLines.iranBook',
        titleKey: 'projects.iranBook',
        url: 'https://book.sadra.nl',
    },
];
