import { routes } from './routes';

export enum FeaturedProjectId {
    IranBook = 'iran-book',
    MinoMarkt = 'mino-markt',
    ProjectAI = 'project-ai',
    SensorHub = 'sensor-hub',
    ShiftPilot = 'shift-pilot',
    TradingBot = 'trading-bot',
}

export function featuredProjectAnchor(id: FeaturedProjectId) {
    return `project-${id}` as const;
}

export function featuredProjectHref(id: FeaturedProjectId) {
    return `${routes.home}#${featuredProjectAnchor(id)}` as const;
}
