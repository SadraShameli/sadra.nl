'use client';

import dynamic from 'next/dynamic';

export const AccountManagement = dynamic(async () => {
    const panel = await import('./AccountManagement');
    return panel.AccountManagement;
});

export const HeroShowcaseForm = dynamic(async () => {
    const panel = await import('./HeroShowcaseForm');
    return panel.HeroShowcaseForm;
});

export const LiftingHub = dynamic(async () => {
    const panel = await import('./lifting/LiftingHub');
    return panel.LiftingHub;
});

export const SensorHubTab = dynamic(async () => {
    const panel = await import('./SensorHubTab');
    return panel.SensorHubTab;
});

export const TradingPlanTab = dynamic(async () => {
    const panel = await import('./TradingPlanTab');
    return panel.TradingPlanTab;
});
