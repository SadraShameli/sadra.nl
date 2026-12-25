import { type TextContext } from '~/lib/i18n/Translator';

import type { TimeWindow, TradingPlanConfig, TradingPlanRow } from './types';

import { DEFAULT_PLAN_NAME, DEFAULT_WINDOWS } from './defaults';

type PlanText = Pick<TextContext<'tradeChecklist'>, 't'>;

type PlanWindows = Readonly<Pick<TradingPlanConfig, 'windows'>>;

export function isStarterPlan(
    text: PlanText,
    plan: Readonly<Pick<TradingPlanRow, 'createdAt' | 'name' | 'updatedAt'>>,
): boolean {
    return (
        plan.name === shownPlanName(text, DEFAULT_PLAN_NAME) &&
        plan.updatedAt.getTime() === plan.createdAt.getTime()
    );
}

export function shownAssessment<
    Assessment extends { readonly planSnapshot: PlanWindows },
>(text: PlanText, assessment: Assessment): Assessment {
    return {
        ...assessment,
        planSnapshot: shownPlanConfig(text, assessment.planSnapshot),
    };
}

export function shownPlan<
    Plan extends { readonly config: TradingPlanConfig; readonly name: string },
>(text: PlanText, plan: Plan): Plan {
    return {
        ...plan,
        config: shownPlanConfig(text, plan.config),
        name: shownPlanName(text, plan.name),
    };
}

export function shownPlanConfig<Config extends PlanWindows>(
    text: PlanText,
    config: Config,
): Config {
    return { ...config, windows: shownWindows(text, config.windows) };
}

export function shownPlanName({ t }: PlanText, name: string): string {
    return name === DEFAULT_PLAN_NAME ? t('plan.defaultName') : name;
}

export function shownWindows(
    { t }: PlanText,
    windows: readonly TimeWindow[],
): TimeWindow[] {
    return windows.map((window) => {
        const standard = DEFAULT_WINDOWS.find(
            ({ label }) => label === window.label,
        );
        return standard === undefined
            ? window
            : { ...window, label: t(`plan.windows.${standard.id}`) };
    });
}

export function storedPlanConfig(
    { t }: PlanText,
    config: TradingPlanConfig,
): TradingPlanConfig {
    return {
        ...config,
        windows: config.windows.map((window) => ({
            ...window,
            label:
                DEFAULT_WINDOWS.find(
                    ({ id }) => t(`plan.windows.${id}`) === window.label,
                )?.label ?? window.label,
        })),
    };
}

export function storedPlanName({ t }: PlanText, name: string): string {
    return name === t('plan.defaultName') ? DEFAULT_PLAN_NAME : name;
}
