import type { Route } from 'next';
import type { StaticImageData } from 'next/image';

import { type UrlObject } from 'node:url';

import BSPImage from '~/assets/images/bsp.jpeg';
import DiplomaImage from '~/assets/images/diploma.jpg';
import CoastalSunsetImage from '~/assets/images/gallery/coastal-sunset.jpg';
import EveningLoungeImage from '~/assets/images/gallery/evening-lounge.jpg';
import PorscheImage from '~/assets/images/gallery/porsche.jpg';
import RooftopTerraceImage from '~/assets/images/gallery/rooftop-terrace.jpg';
import SetupImage from '~/assets/images/gallery/setup.jpg';
import SpainChurchImage from '~/assets/images/gallery/spain-church.jpg';
import SpainPoolImage from '~/assets/images/gallery/spain-pool.jpg';
import SunnyBenchImage from '~/assets/images/gallery/sunny-bench.jpg';
import NobearsImage from '~/assets/images/nobears.jpg';
import MinoMarktPreviewImage from '~/assets/images/portfolio/mino-markt.webp';
import TradingBotPreviewImage from '~/assets/images/portfolio/trading-bot.webp';
import ProjectAIImage from '~/assets/images/projectai.jpg';
import SensorHubImage from '~/assets/images/units.jpg';

import { FeaturedProjectId } from './PortfolioProjectNavigation';
import { routes } from './routes';
import { SITE_NAME } from './siteName';
import { getPublicSiteOrigin, type PublicSiteOrigin } from './url';

export enum HeroMode {
    Engineer = 'engineer',
    Trader = 'trader',
}

export enum PortfolioSectionId {
    Education = 'education',
    Experience = 'experience',
    Projects = 'projects',
}

export enum SensorMetric {
    Humidity = 'humidity',
    Loudness = 'loudness',
    Temperature = 'temperature',
}

export enum ToolTicker {
    Checklist = '$CHKL',
    Lifting = '$LIFT',
    Portfolio = '$PORT',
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
    readonly photo: CaptionedPhoto;
    readonly project: PortfolioSectionView;
}

export interface HeroModeCopy {
    readonly punctuation: string;
    readonly word: string;
}

export interface LoopingVideo {
    readonly poster: string;
    readonly src: string;
}

export interface PortfolioSection {
    readonly entries: readonly PortfolioSectionView[];
    readonly eyebrow: string;
    readonly heading: EmphasisHeading;
    readonly id: PortfolioSectionId;
    readonly number: string;
}

export type PortfolioSectionView = {
    date: string;
    highlights?: string[];
    imageAlt?: string;
    imageUrl?: string;
    location?: { title: string; url?: ExternalUrl | null };
    role?: null | string;
    skills?: string[];
    summary?: null | string;
    title: string;
    url?: ExternalUrl | null | PublicSiteOrigin;
};

export interface SensorMetricCopy {
    readonly label: string;
    readonly metric: SensorMetric;
    readonly unit: string;
}

export interface SiteTool {
    readonly description: string;
    readonly href: Route;
    readonly shortTitle: string;
    readonly sparkline: string;
    readonly ticker: ToolTicker;
    readonly title: string;
}

type HomepageData = {
    readonly about: {
        readonly gallery: readonly CaptionedPhoto[];
        readonly garage: {
            readonly alt: string;
            readonly caption: string;
            readonly tag: string;
        };
        readonly heading: EmphasisHeading;
        readonly spotifyEmbedUrl: ExternalUrl;
        readonly spotifyLabel: string;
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
        readonly averageLabel: string;
        readonly lead: string;
        readonly modes: Readonly<Record<HeroMode, HeroModeCopy>>;
        readonly payoutLabel: string;
        readonly portfolioLabel: string;
        readonly profitAndLossLabel: string;
        readonly reverse: string;
        readonly toolsLabel: string;
        readonly winRateLabel: string;
    };
    readonly live: {
        readonly body: string;
        readonly heading: EmphasisHeading;
    };
    readonly metaTitle: string;
    readonly portfolio: {
        readonly body: string;
        readonly heading: EmphasisHeading;
        readonly linkLabel: string;
        readonly projectLinkLabel: string;
        readonly selectorLabel: string;
    };
    readonly recordings: {
        readonly body: string;
        readonly decorChip: string;
        readonly decorVideo: LoopingVideo;
        readonly heading: EmphasisHeading;
    };
    readonly sensorHub: {
        readonly body: string;
        readonly heading: EmphasisHeading;
        readonly linkLabel: string;
        readonly metrics: readonly SensorMetricCopy[];
        readonly video: LoopingVideo;
        readonly videoChip: string;
    };
    readonly tools: {
        readonly body: string;
        readonly heading: EmphasisHeading;
    };
};

type PortfolioData = {
    education: PortfolioSectionView[];
    experience: PortfolioSectionView[];
    heroHeading: EmphasisHeading;
    heroHeadline: string;
    metaDescription: string;
    metaTitle: string;
    projects: PortfolioSectionView[];
    sections: readonly PortfolioSection[];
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

export function portfolioSectionHref(id: PortfolioSectionId): UrlObject {
    return { hash: id, pathname: routes.portfolio };
}

export const GITHUB_PROFILE_URL = 'https://github.com/SadraShameli';
const SITE_OWNER_NAME = 'Sadra Shameli';

export const siteContent: SiteData = {
    email: 'sadra.shameli1@gmail.com',
    manifest: {
        description: 'Daytrader, engineer',
        name: SITE_OWNER_NAME,
        shortName: 'Sadra',
    },
    metaDescription: `${SITE_OWNER_NAME} is a futures daytrader and software engineer in the Netherlands. Explore his trading tools, prop firm calculators and personal projects.`,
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
        sparkline: '0,38 20,34 40,36 60,26 80,30 100,18 120,22 140,12 160,8',
        ticker: ToolTicker.PropCalculator,
        title: 'Prop firm calculator',
    },
    {
        description:
            'Every rule ticked off before an entry. No checklist, no trade.',
        href: routes.tradeChecklist.index,
        shortTitle: 'Trade checklist',
        sparkline: '0,30 20,28 40,30 60,24 80,24 100,20 120,18 140,16 160,14',
        ticker: ToolTicker.Checklist,
        title: 'Trade checklist',
    },
    {
        description:
            'Sets, reps and progress from the gym, logged in one place.',
        href: routes.lifting.index,
        shortTitle: 'Lifting tracker',
        sparkline: '0,42 20,40 40,36 60,36 80,28 100,26 120,18 140,16 160,6',
        ticker: ToolTicker.Lifting,
        title: 'Lifting tracker',
    },
    {
        description: 'My trading portfolio, laid out in the open.',
        href: routes.portfolio,
        shortTitle: 'Portfolio',
        sparkline: '0,20 20,30 40,24 60,34 80,22 100,26 120,14 140,20 160,10',
        ticker: ToolTicker.Portfolio,
        title: 'Portfolio',
    },
];

const PORTFOLIO_HEADLINE =
    'Futures daytrader and software engineer, focused on the markets and building tools for trading, strategy analysis and risk management.';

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
        garage: {
            alt: 'A line drawing of a modern hypercar under a spotlight',
            caption: 'The garage',
            tag: 'No. 01',
        },
        heading: { before: 'Who I am,', emphasis: 'and some photography' },
        spotifyEmbedUrl:
            'https://open.spotify.com/embed/track/0BxE4FqsDD1Ot4YuBXwAPp?theme=0',
        spotifyLabel: 'On repeat',
    },
    closing: {
        body: 'Markets keep hours. I don’t. A question about a tool, a spot for a Sensor Hub, or just something to say.',
        contactLabel: 'Get in touch',
        directMessageLabel: 'Send a DM',
        eyebrow: 'After the bell',
        heading: { before: 'Let’s', emphasis: 'talk.', stacked: true },
        madeBy: 'Designed and built by me in the Netherlands',
        marquee: ['Daytrader', 'Engineer'],
    },
    hero: {
        averageLabel: 'Average',
        lead: PORTFOLIO_HEADLINE,
        modes: {
            [HeroMode.Engineer]: {
                punctuation: '.',
                word: 'engineer',
            },
            [HeroMode.Trader]: {
                punctuation: ',',
                word: 'Daytrader',
            },
        },
        payoutLabel: 'Paid out',
        portfolioLabel: 'Portfolio',
        profitAndLossLabel: 'Today’s P&L',
        reverse:
            'Turn the watch over and you get the other half: the software, the hardware and the tools I build.',
        toolsLabel: 'See the tools',
        winRateLabel: 'Win rate',
    },
    live: {
        body: 'Ever been curious about the temperature, humidity and loudness at different spots measured by Sensor Hub in real time?',
        heading: { before: 'Live', emphasis: 'readings' },
    },
    metaTitle: `${SITE_OWNER_NAME} | Daytrader & Engineer`,
    portfolio: {
        body: 'From trading systems and connected hardware to a self-driving robot and an online storefront. A few things I’ve built along the way.',
        heading: { before: 'Selected', emphasis: 'work.' },
        linkLabel: 'Explore the portfolio',
        projectLinkLabel: 'View project',
        selectorLabel: 'Selected projects',
    },
    recordings: {
        body: 'Recorded by Sensor Hub devices placed at locations across the Netherlands. Put your headphones on.',
        decorChip: 'Headphones on',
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
        videoChip: 'Unit 01 · Handmade',
    },
    tools: {
        body: 'Tools I built because I needed them: for the trading day, the gym and the portfolio.',
        heading: { before: 'The', emphasis: 'toolkit' },
    },
};

export const experienceNobears: PortfolioSectionView = {
    date: 'Jun 2024 - Present',
    highlights: [
        'Serve as a client’s lead developer, translating business requirements into technical solutions and working on-site one day per week.',
        'Develop and maintain 15+ client websites and platforms from planning to production, achieving 93% billability.',
        'Designed and built an integrated development platform combining ticket management, AI-assisted coding, pull request reviews and software delivery in a single workflow.',
        'Built AI-powered applications for communications, customer assistance and marketing, integrating LLM APIs with backend services and web interfaces.',
        'Developed specialized AI agents to automate service desk tasks, software upgrades, accessibility improvements (WCAG) and SEO.',
    ],
    imageUrl: NobearsImage.src,
    location: {
        title: 'Rotterdam, The Netherlands',
        url: 'https://www.google.com/maps?um=1&ie=UTF-8&fb=1&gl=nl&sa=X&geocode=Kc3CLHCYNMRHMSJcUppE2IGX&daddr=Goudsesingel+164,+3011+KD+Rotterdam',
    },
    role: 'Solutions Developer',
    skills: [
        'TypeScript',
        'React',
        'Next.js',
        'Python',
        'PHP',
        'Twig',
        'FastAPI',
        'MySQL',
        'PostgreSQL',
        'Docker',
    ],
    summary:
        'Develop and maintain production applications and AI solutions for clients including Cotap, Tony’s Chocolonely, TNO, Bram Ladage, Geleidehonden, Topbrands, Van der Lelie and Platform ACCT.',
    title: 'NOBEARS',
    url: 'https://www.nobears.com',
};

export const experienceBSP = {
    date: 'Dec 2021 - Jun 2023',
    highlights: [
        'Designed sensor devices and developed a full-stack application to collect, process and visualize sensor data, integrating hardware and software into a complete monitoring system.',
        "Implemented a CI/CD pipeline in Azure DevOps, automating the team's build and deployment processes.",
    ],
    imageUrl: BSPImage.src,
    location: {
        title: 'Rotterdam, The Netherlands',
        url: 'https://goo.gl/maps/v9asMxGqgKwcvwQw5',
    },
    role: 'Full-Stack Developer',
    skills: [
        'React',
        'TypeScript',
        'Next.js',
        'ASP.NET',
        'SQL',
        'C++',
        'Azure DevOps',
    ],
    summary:
        'Developed connected devices and the software used to process and visualise their sensor data.',
    title: 'Blue Star Planning',
    url: 'https://bluestarplanning.com',
} satisfies PortfolioSectionView;

export const projectTradingBot = {
    date: 'Sep 2025 - Present',
    highlights: [
        'Developed and currently operate a modular Python trading platform that executes live trades with real capital and supports historical backtesting.',
        'Implemented broker integrations, automated risk controls and resilient order recovery.',
        'Built automated regression tests and replay tools to validate system behavior and execution reliability.',
        'Developed research workflows for statistical analysis, strategy optimization and AI-assisted development.',
    ],
    imageAlt:
        'TradingBot illustration connecting market data, a strategy engine and risk-controlled execution',
    imageUrl: TradingBotPreviewImage.src,
    location: {
        title: 'Rijswijk, The Netherlands',
    },
    role: 'Automated trading platform',
    skills: [
        'Python',
        'NautilusTrader',
        'NumPy',
        'pandas',
        'SciPy',
        'Optuna',
        'SQLAlchemy',
        'Pydantic',
        'Redis',
        'pytest',
        'Docker',
    ],
    summary:
        'A systematic trading framework used to research strategies and operate live trading across assets and timeframes.',
    title: 'TradingBot',
} satisfies PortfolioSectionView;

export const experienceTrading: PortfolioSectionView = {
    date: 'Mar 2023 - Present',
    imageAlt: projectTradingBot.imageAlt,
    imageUrl: projectTradingBot.imageUrl,
    location: { title: 'Rijswijk, The Netherlands' },
    role: 'Futures daytrader',
    skills: ['NQ futures', 'Risk management', 'Strategy research', 'Python'],
    summary:
        'Trade NQ futures with my own capital and through futures prop firms. I passed prop-firm evaluations, earned multiple payouts on funded accounts and progressed to live accounts through consistent performance.',
    title: 'Independent trading',
};

export const projectSadraNl: PortfolioSectionView = {
    date: 'Mar 2024 - Present',
    highlights: [
        'Designed and developed a full-stack application with authentication, role-based access control, database management and secure third-party API integrations.',
        'Implemented automated testing and production error monitoring.',
    ],
    location: { title: 'Rijswijk, The Netherlands' },
    role: 'Full-stack web application',
    skills: [
        'TypeScript',
        'Node.js',
        'Next.js',
        'tRPC',
        'PostgreSQL',
        'Playwright',
        'Sentry',
    ],
    summary:
        'Personal site and trading toolkit hosting my portfolio, resume generator, prop-firm calculator, trade checklist and accounting importer. Also serves as the platform for <strong>Sensor Hub</strong> IoT devices.',
    title: SITE_NAME,
    url: getPublicSiteOrigin(),
};

export const projectMinoMarkt = {
    date: 'Nov 2024 - Present',
    highlights: [
        'Developed a WooCommerce e-commerce platform supporting online orders for more than 100 products.',
        'Implemented a loyalty program, subscriptions, refund functionality and a store locator with live store availability.',
    ],
    imageAlt:
        'Minimal Mino Markt & Grill wordmark artwork in warm copper and cream',
    imageUrl: MinoMarktPreviewImage.src,
    location: {
        title: 'Alkmaar, The Netherlands',
        url: 'https://www.google.com/maps/search/?api=1&query=Mino%20Markt%20%26%20Grill%20Alkmaar',
    },
    role: 'E-commerce platform',
    skills: ['WooCommerce', 'PHP', 'Twig', 'TypeScript', 'MySQL'],
    summary:
        'I built this WooCommerce storefront for my brother’s business, <strong>Mino Markt & Grill</strong> in Alkmaar. It supports online ordering, scheduled pickup, loyalty and refunds.',
    title: 'Mino Markt',
    url: 'https://minomarkt.nl',
} satisfies PortfolioSectionView;

export const projectSensorHub: PortfolioSectionView = {
    date: 'Feb 2024 - Present',
    highlights: [
        'Designed, built and deployed three ESP32-based sensor devices with custom C++ firmware across the Netherlands, streaming temperature, humidity and noise measurements in real time.',
        'Developed the backend API, database and web interface for collecting, storing and visualizing sensor data.',
    ],
    imageUrl: SensorHubImage.src,
    location: { title: 'Rotterdam, The Netherlands' },
    role: 'IoT environmental monitoring system',
    skills: ['C++', 'ESP32', 'REST APIs', 'PostgreSQL'],
    summary: `Self-designed IoT telemetry devices, 3 currently deployed across the Netherlands, continuously streaming temperature, humidity and noise data back to ${SITE_NAME}.`,
    title: 'Sensor Hub',
    url: 'https://github.com/SadraShameli/SensorHub',
};

export const projectProjectAI: PortfolioSectionView = {
    date: 'Sep 2022 - Dec 2022',
    highlights: [
        'Autonomous driving via TensorFlow on-device inference, navigating a course and avoiding obstacles with no cloud dependency',
        'Multithreaded C++ firmware running sensing, inference and motor control on separate threads to keep the control loop inside real-time budgets',
        'Custom 3D-printed chassis tuned for the sensor and motor layout',
        'Manual override via PS4 / PS5 controller as a safety fallback',
    ],
    imageUrl: ProjectAIImage.src,
    location: { title: 'Delft, The Netherlands' },
    role: 'Self-driving robot',
    skills: ['Python', 'C++', 'Machine Learning', '3D Printing'],
    summary:
        'A self-driving robot on custom 3D-printed hardware, able to follow a course and avoid obstacles on its own.',
    title: 'Project A.I.',
    url: 'https://github.com/SadraShameli/ProjectAI',
};

export const educationGrotius: PortfolioSectionView = {
    date: 'Sep 2020 - Aug 2023',
    imageUrl: DiplomaImage.src,
    location: {
        title: 'Delft, The Netherlands',
    },
    role: 'VWO - Science & Technology (Natuur & Techniek)',
    title: 'Grotius College',
    url: 'https://www.grotiuscollege.nl',
};

const portfolioEducation: PortfolioSectionView[] = [educationGrotius];

const portfolioExperience: PortfolioSectionView[] = [
    experienceTrading,
    experienceNobears,
    experienceBSP,
];

const portfolioProjects: PortfolioSectionView[] = [
    projectTradingBot,
    projectSadraNl,
    projectMinoMarkt,
    projectSensorHub,
    projectProjectAI,
];

export const featuredPortfolioProjects: readonly [
    FeaturedPortfolioProject,
    ...FeaturedPortfolioProject[],
] = [
    {
        id: FeaturedProjectId.TradingBot,
        photo: {
            alt: projectTradingBot.imageAlt,
            caption: 'The system',
            image: TradingBotPreviewImage,
            tag: 'Trading systems',
        },
        project: projectTradingBot,
    },
    {
        id: FeaturedProjectId.SensorHub,
        photo: {
            alt: 'Sensor Hub environmental telemetry devices in their custom enclosures',
            caption: 'The hardware',
            image: SensorHubImage,
            tag: 'Connected devices',
        },
        project: projectSensorHub,
    },
    {
        id: FeaturedProjectId.ProjectAI,
        photo: {
            alt: 'Project A.I. self-driving robot on its custom chassis',
            caption: 'The prototype',
            image: ProjectAIImage,
            tag: 'Robotics',
        },
        project: projectProjectAI,
    },
    {
        id: FeaturedProjectId.MinoMarkt,
        photo: {
            alt: projectMinoMarkt.imageAlt,
            caption: 'The market',
            image: MinoMarktPreviewImage,
            tag: 'Commerce',
        },
        project: projectMinoMarkt,
    },
];

export const portfolioContent: PortfolioData = {
    education: portfolioEducation,
    experience: portfolioExperience,
    heroHeading: { before: 'Selected', emphasis: 'work' },
    heroHeadline: PORTFOLIO_HEADLINE,
    metaDescription: `${SITE_OWNER_NAME} is a futures daytrader and software engineer. Explore his trading frameworks, prop firm calculators and tools for analysis and risk management.`,
    metaTitle: 'Portfolio',
    projects: portfolioProjects,
    sections: [
        {
            entries: portfolioExperience,
            eyebrow: 'Experience',
            heading: { before: 'Work', emphasis: 'experience' },
            id: PortfolioSectionId.Experience,
            number: '01',
        },
        {
            entries: portfolioProjects,
            eyebrow: 'Projects',
            heading: { before: 'Recent', emphasis: 'projects' },
            id: PortfolioSectionId.Projects,
            number: '02',
        },
        {
            entries: portfolioEducation,
            eyebrow: 'Education',
            heading: { emphasis: 'Education' },
            id: PortfolioSectionId.Education,
            number: '03',
        },
    ],
};
