'use client';

import { ChevronDown, ListChecks, Pencil } from 'lucide-react';
import { useTransition } from 'react';

import type { TradingPlanRow } from '~/lib/trading/types';

import {
    BlockableLink,
    useAskBeforeLosingChanges,
} from '~/components/NavigationBlocker';
import { useIsPagePending } from '~/components/PendingPage';
import { reportActionFailure } from '~/components/reportActionFailure';
import { Button } from '~/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { routes, withQuery } from '~/lib/site/routes';
import { setActiveTradingPlan } from '~/lib/trading/actions';
import { isStarterPlan } from '~/lib/trading/planText';

export function ActivePlanRow({
    activePlan,
    plans,
}: {
    readonly activePlan: TradingPlanRow;
    readonly plans: readonly TradingPlanRow[];
}) {
    const { t } = useText('tradeChecklist');
    const isPagePending = useIsPagePending();
    const [isSwitching, startSwitch] = useTransition();
    const askBeforeLosing = useAskBeforeLosingChanges();

    const switchPlan = (planId: string) => {
        if (planId === activePlan.id) return;
        askBeforeLosing(() =>
            startSwitch(async () => {
                try {
                    await setActiveTradingPlan({ planId });
                } catch (error) {
                    reportActionFailure(error, t('history.switchPlanFailed'));
                }
            }),
        );
    };

    return (
        <div className="app-trade-checklist__active-plan flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1 basis-60">
                <p className="m-0 text-xs text-ink-muted">
                    {t(
                        !isPagePending && isStarterPlan({ t }, activePlan)
                            ? 'history.starterPlan'
                            : 'history.activePlan',
                    )}
                </p>
                <p className="m-0 mt-0.5 font-medium wrap-anywhere text-ink">
                    {isPagePending ? (
                        <SkeletonText className="w-40" />
                    ) : (
                        activePlan.name
                    )}
                </p>
            </div>
            <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto">
                <Button asChild variant="outline">
                    <BlockableLink
                        href={withQuery(routes.profile.tradingPlans, {
                            plan: activePlan.id,
                        })}
                    >
                        <Pencil />
                        {t('history.editPlan')}
                    </BlockableLink>
                </Button>
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <Button disabled={isSwitching} variant="outline">
                            {t('history.switchPlan')}
                            <ChevronDown />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="w-72 max-w-[calc(100vw-2rem)]"
                    >
                        <DropdownMenuRadioGroup
                            onValueChange={switchPlan}
                            value={activePlan.id}
                        >
                            {plans.map((plan) => (
                                <DropdownMenuRadioItem
                                    className="app-trade-checklist__plan-switch-item wrap-anywhere"
                                    key={plan.id}
                                    value={plan.id}
                                >
                                    {plan.name}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <BlockableLink href={routes.profile.tradingPlans}>
                                <ListChecks aria-hidden />
                                {t('shared.allPlans')}
                            </BlockableLink>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
