import type { Route } from 'next';
import type { StaticImageData } from 'next/image';

import CoastalSunsetImage from '~/assets/images/gallery/coastal-sunset.jpg';
import EveningLoungeImage from '~/assets/images/gallery/evening-lounge.jpg';
import PorscheImage from '~/assets/images/gallery/porsche.jpg';
import RooftopTerraceImage from '~/assets/images/gallery/rooftop-terrace.jpg';
import SetupImage from '~/assets/images/gallery/setup.jpg';
import SpainChurchImage from '~/assets/images/gallery/spain-church.jpg';
import SpainPoolImage from '~/assets/images/gallery/spain-pool.jpg';
import SunnyBenchImage from '~/assets/images/gallery/sunny-bench.jpg';
import MinoMarktPreviewImage from '~/assets/images/portfolio/mino-markt.webp';
import TradingBotPreviewImage from '~/assets/images/portfolio/trading-bot.webp';
import ProjectAIImage from '~/assets/images/projectai.jpg';
import SensorHubImage from '~/assets/images/units.jpg';

import { FeaturedProjectId } from './featuredProject';
import { routes } from './routes';

export enum HeroMode {
    Engineer = 'engineer',
    Trader = 'trader',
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

export interface CaptionedPhoto {
    readonly alt: string;
    readonly caption: string;
    readonly image: StaticImageData;
    readonly tag: string;
}

export interface EmphasisHeading {
    readonly after?: string;
    readonly before?: string;
    readonly emphasis: string;
    readonly stacked?: boolean;
}

export type ExternalUrl = `https://${string}`;

export interface FeaturedPortfolioProject {
    readonly id: FeaturedProjectId;
    readonly line: string;
    readonly photo: Pick<CaptionedPhoto, 'alt' | 'image'>;
    readonly role: string;
    readonly title: string;
}

export interface HeroModeCopy {
    readonly punctuation: string;
    readonly word: string;
}

export interface LoopingVideo {
    readonly poster: string;
    readonly src: string;
}

export interface OnRepeatRecord {
    readonly heading: EmphasisHeading;
    readonly spotifyTrackId: string;
}

export interface SensorMetricCopy {
    readonly label: string;
    readonly metric: SensorMetric;
    readonly unit: string;
}

export interface SiteTool {
    readonly description: string;
    readonly href: Route;
    readonly shortTitle: string;
    readonly ticker: ToolTicker;
    readonly title: string;
}

type HomepageData = {
    readonly about: {
        readonly gallery: readonly CaptionedPhoto[];
        readonly heading: EmphasisHeading;
        readonly record: OnRepeatRecord;
    };
    readonly closing: {
        readonly body: string;
        readonly contactLabel: string;
        readonly directMessageLabel: string;
        readonly eyebrow: string;
        readonly heading: EmphasisHeading;
        readonly madeBy: string;
        readonly marquee: readonly string[];
    };
    readonly hero: {
        readonly modes: Readonly<Record<HeroMode, HeroModeCopy>>;
        readonly toolsLabel: string;
    };
    readonly live: {
        readonly body: string;
        readonly heading: EmphasisHeading;
    };
    readonly metaTitle: string;
    readonly portfolio: {
        readonly heading: EmphasisHeading;
    };
    readonly recordings: {
        readonly body: string;
        readonly decorVideo: LoopingVideo;
        readonly heading: EmphasisHeading;
    };
    readonly sensorHub: {
        readonly body: string;
        readonly heading: EmphasisHeading;
        readonly linkLabel: string;
        readonly metrics: readonly SensorMetricCopy[];
        readonly video: LoopingVideo;
    };
    readonly tools: {
        readonly body: string;
        readonly heading: EmphasisHeading;
    };
};

type SiteData = {
    email: string;
    manifest: SiteManifest;
    metaDescription: string;
    metaTitle: string;
    profiles: SocialProfile[];
    socialLinks: {
        platform: string;
        title: string;
        url: ExternalUrl;
    }[];
};

type SiteManifest = {
    description: string;
    name: string;
    shortName: string;
};

type SocialProfile = {
    platform: string;
    title: string;
    url: ExternalUrl;
};

export const GITHUB_PROFILE_URL = 'https://github.com/SadraShameli';
const SITE_OWNER_NAME = 'Sadra Shameli';

export const siteContent: SiteData = {
    email: 'sadra.shameli1@gmail.com',
    manifest: {
        description: 'Trader, engineer',
        name: SITE_OWNER_NAME,
        shortName: 'Sadra',
    },
    metaDescription: `${SITE_OWNER_NAME} is a futures trader and software engineer in the Netherlands. Explore his trading tools, prop firm calculators and personal projects.`,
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

export function siteToolTitle(ticker: ToolTicker): string {
    return siteTool(ticker).title;
}

export const siteTools: readonly SiteTool[] = [
    {
        description: 'Run the numbers on a challenge before you pay for it.',
        href: routes.propCalculator.index,
        shortTitle: 'Prop calculator',
        ticker: ToolTicker.PropCalculator,
        title: 'Prop firm calculator',
    },
    {
        description:
            'Every rule ticked off before an entry. No checklist, no trade.',
        href: routes.tradeChecklist.index,
        shortTitle: 'Trade checklist',
        ticker: ToolTicker.Checklist,
        title: 'Trade checklist',
    },
    {
        description:
            'Sets, reps and progress from the gym, logged in one place.',
        href: routes.lifting.index,
        shortTitle: 'Lifting tracker',
        ticker: ToolTicker.Lifting,
        title: 'Lifting tracker',
    },
];

export const homepageContent: HomepageData = {
    about: {
        gallery: [
            {
                alt: 'Sitting on a wooden bench in the sunshine',
                caption: 'A moment in the sun',
                image: SunnyBenchImage,
                tag: 'Outdoors',
            },
            {
                alt: 'Sitting on a rooftop terrace overlooking the city and mountains',
                caption: 'Rooftop drinks',
                image: RooftopTerraceImage,
                tag: 'Rooftop',
            },
            {
                alt: 'Watching the sunset over the coast from a terrace',
                caption: 'Sunset by the sea',
                image: CoastalSunsetImage,
                tag: 'Coast',
            },
            {
                alt: 'Relaxing on a lounge sofa with drinks in the evening',
                caption: 'An evening out',
                image: EveningLoungeImage,
                tag: 'Evening',
            },
            {
                alt: 'A pool in Spain',
                caption: 'The pool',
                image: SpainPoolImage,
                tag: 'Spain',
            },
            {
                alt: 'A church in Spain',
                caption: 'The church',
                image: SpainChurchImage,
                tag: 'Spain',
            },
            {
                alt: 'The Porsche in the garage',
                caption: 'The Porsche',
                image: PorscheImage,
                tag: 'Garage',
            },
            {
                alt: 'The desk setup with trading screens',
                caption: 'The setup',
                image: SetupImage,
                tag: 'Desk',
            },
        ],
        heading: { before: 'Who I am,', emphasis: 'and some photography' },
        record: {
            heading: { before: 'On', emphasis: 'repeat.' },
            spotifyTrackId: '0BxE4FqsDD1Ot4YuBXwAPp',
        },
    },
    closing: {
        body: 'Markets keep hours. I don’t. A question about a tool, a spot for a Sensor Hub, or just something to say.',
        contactLabel: 'Get in touch',
        directMessageLabel: 'Send a DM',
        eyebrow: 'After the bell',
        heading: { before: 'Let’s', emphasis: 'talk.' },
        madeBy: 'Designed and built by me in the Netherlands',
        marquee: ['Trader', 'Engineer'],
    },
    hero: {
        modes: {
            [HeroMode.Engineer]: {
                punctuation: '.',
                word: 'engineer',
            },
            [HeroMode.Trader]: {
                punctuation: ',',
                word: 'Trader',
            },
        },
        toolsLabel: 'See the tools',
    },
    live: {
        body: 'Ever been curious about the temperature, humidity and loudness at different spots measured by Sensor Hub in real time?',
        heading: { before: 'Live', emphasis: 'readings' },
    },
    metaTitle: `${SITE_OWNER_NAME} | Trader & Engineer`,
    portfolio: {
        heading: { before: 'Selected', emphasis: 'projects.' },
    },
    recordings: {
        body: 'Recorded by Sensor Hub devices placed at locations across the Netherlands. Put your headphones on.',
        decorVideo: {
            poster: '/headphone-poster.webp',
            src: '/headphone.mp4',
        },
        heading: { before: 'Noise', emphasis: 'recordings.', stacked: true },
    },
    sensorHub: {
        body: 'Devices made by me, designed to record and register climate telemetry and noise pollution data.',
        heading: { before: 'This is', emphasis: 'Sensor Hub.', stacked: true },
        linkLabel: 'See the live readings',
        metrics: [
            {
                label: 'Temperature',
                metric: SensorMetric.Temperature,
                unit: '°C',
            },
            { label: 'Humidity', metric: SensorMetric.Humidity, unit: '%RH' },
            { label: 'Loudness', metric: SensorMetric.Loudness, unit: 'dB' },
        ],
        video: {
            poster: '/sensorUnit-poster.webp',
            src: '/sensorUnit.mp4',
        },
    },
    tools: {
        body: 'Tools I built because I needed them: for the trading day and for the gym.',
        heading: { before: 'The', emphasis: 'toolkit' },
    },
};

export const featuredPortfolioProjects: readonly [
    FeaturedPortfolioProject,
    ...FeaturedPortfolioProject[],
] = [
    {
        id: FeaturedProjectId.TradingBot,
        line: 'Researches strategies and trades them live, with real capital.',
        photo: {
            alt: 'TradingBot illustration connecting market data, a strategy engine and risk-controlled execution',
            image: TradingBotPreviewImage,
        },
        role: 'Automated trading platform',
        title: 'TradingBot',
    },
    {
        id: FeaturedProjectId.SensorHub,
        line: 'Three devices across the Netherlands, streaming day and night.',
        photo: {
            alt: 'Sensor Hub environmental telemetry devices in their custom enclosures',
            image: SensorHubImage,
        },
        role: 'IoT environmental monitoring system',
        title: 'Sensor Hub',
    },
    {
        id: FeaturedProjectId.ProjectAI,
        line: 'Follows a course and avoids obstacles, entirely on its own.',
        photo: {
            alt: 'Project A.I. self-driving robot on its custom chassis',
            image: ProjectAIImage,
        },
        role: 'Self-driving robot',
        title: 'Project A.I.',
    },
    {
        id: FeaturedProjectId.MinoMarkt,
        line: 'The online shop I built for my brother’s business in Alkmaar.',
        photo: {
            alt: 'Minimal Mino Markt & Grill wordmark artwork in warm copper and cream',
            image: MinoMarktPreviewImage,
        },
        role: 'E-commerce platform',
        title: 'Mino Markt',
    },
];
