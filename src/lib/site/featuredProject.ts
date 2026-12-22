import { routes } from './routes';

export enum FeaturedProjectId {
    MinoMarkt = 'mino-markt',
    ProjectAI = 'project-ai',
    SensorHub = 'sensor-hub',
    TradingBot = 'trading-bot',
}

export function featuredProjectAnchor(id: FeaturedProjectId) {
    return `project-${id}` as const;
}

export function featuredProjectHref(id: FeaturedProjectId) {
    return `${routes.home}#${featuredProjectAnchor(id)}` as const;
}
