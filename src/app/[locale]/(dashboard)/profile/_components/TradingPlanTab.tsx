'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
    ArrowLeft,
    Check,
    Copy,
    GripVertical,
    MoreHorizontal,
    Pencil,
    Plus,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import {
    useEffect,
    useOptimistic,
    useRef,
    useState,
    useTransition,
} from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import type { TradingPlanRow } from '~/lib/trading/types';

import { DefaultTradingPlanSetup } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/DefaultTradingPlanSetup';
import { DashboardActions } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { BlockableLink } from '~/components/NavigationBlocker';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { reportActionFailure } from '~/components/reportActionFailure';
import {
    deleteRowAction,
    linkRowAction,
    type RowAction,
    RowActionKind,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Dialog } from '~/components/ui/dialog';
import { SkeletonText } from '~/components/ui/skeleton';
import {
    Sortable,
    SortableContent,
    SortableItem,
    SortableItemHandle,
} from '~/components/ui/sortable';
import { useIsClient } from '~/components/useIsClient';
import { Link, usePathname, useRouter } from '~/lib/i18n/navigation';
import { type MessageKey } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    type TradingPlanCreateInput,
    tradingPlanCreateSchema,
} from '~/lib/schemas/sensor-hub';
import { routes, sameOriginRoute, withQuery } from '~/lib/site/routes';
import {
    cloneTradingPlan,
    createTradingPlan,
    deleteTradingPlan,
    reorderTradingPlans,
    setActiveTradingPlan,
} from '~/lib/trading/actions';
import { cn } from '~/lib/utilities';

import { PlanEditor } from './PlanEditor';

const PLAN_SUCCESSES: Readonly<
    Partial<Record<string, MessageKey<'profile.plans.successes'>>>
> = {
    plan_activated: 'plan_activated',
    plan_cloned: 'plan_cloned',
    plan_created: 'plan_created',
    plan_deleted: 'plan_deleted',
    plan_saved: 'plan_saved',
};

const PLAN_FAILURES: Readonly<
    Partial<Record<string, MessageKey<'profile.plans.failures'>>>
> = {
    plan_last_remaining: 'plan_last_remaining',
    plan_name_required: 'plan_name_required',
    plan_not_found: 'plan_not_found',
};

const PLAN_COLUMNS_CLASS =
    'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,2fr)_2rem]';

const PLAN_ROW_CLASS = cn(
    'app-profile__plan-row',
    'relative grid min-h-13 grid-cols-[minmax(0,1fr)_auto_2rem] items-center gap-x-3 border-b border-line-faint bg-ground py-2',
    PLAN_COLUMNS_CLASS,
);

const PLAN_DATE_CLASS =
    'm-0 type-dashboard-detail text-ink-muted tabular-nums max-md:order-last max-md:col-span-full max-md:pl-7';

const PENDING_PLAN_ROWS = 3;

export function PendingTradingPlans() {
    return (
        <PendingPage>
            <div className="app-profile__trading-plans">
                <PlanList plans={[]} />
            </div>
        </PendingPage>
    );
}

export function TradingPlanTab({ plans }: { plans: TradingPlanRow[] }) {
    const t = useTranslations('profile.plans');
    const editingId = useSearchParams().get('plan');
    const editing = plans.find((plan) => plan.id === editingId);
    usePlanToast();

    return (
        <div className="app-profile__trading-plans">
            {editing !== undefined && (
                <DashboardActions>
                    <Button asChild className="order-first" variant="ghost">
                        <BlockableLink href={routes.profile.tradingPlans}>
                            <ArrowLeft />
                            {t('allPlans')}
                        </BlockableLink>
                    </Button>
                </DashboardActions>
            )}
            {editing === undefined ? (
                <PlanList plans={plans} />
            ) : (
                <PlanEditor
                    key={`${editing.id}:${editing.updatedAt.toISOString()}`}
                    plan={editing}
                />
            )}
        </div>
    );
}

function activatePlan(
    plans: TradingPlanRow[],
    planId: string,
): TradingPlanRow[] {
    return plans.map((plan) => ({ ...plan, isActive: plan.id === planId }));
}

function PendingPlanRow() {
    const t = useTranslations('profile.plans');
    return (
        <li className={PLAN_ROW_CLASS}>
            <div className="flex min-w-0 items-center gap-1">
                <Button
                    aria-hidden
                    className="-ml-2 text-ink-muted"
                    size="icon-sm"
                    tabIndex={-1}
                    type="button"
                    variant="ghost"
                >
                    <GripVertical />
                </Button>
                <SkeletonText className="w-36" />
            </div>
            <div />
            <p className={PLAN_DATE_CLASS}>
                <span className="md:sr-only">{t('updated')} </span>
                <SkeletonText className="w-32" />
            </p>
            <Button
                aria-hidden
                className="justify-self-end"
                size="icon-sm"
                tabIndex={-1}
                type="button"
                variant="ghost"
            >
                <MoreHorizontal />
            </Button>
        </li>
    );
}

function PlanList({ plans }: { plans: TradingPlanRow[] }) {
    type PlanListChange = (plans: TradingPlanRow[]) => TradingPlanRow[];
    const t = useTranslations('profile.plans');
    const isPending = useIsPagePending();
    const [displayedPlans, applyOptimisticChange] = useOptimistic(
        plans,
        (current: TradingPlanRow[], change: PlanListChange) => change(current),
    );
    const [newDialogOpen, setNewDialogOpen] = useState(false);
    const newPlanForm = useForm<TradingPlanCreateInput>({
        defaultValues: { name: '' },
        resolver: zodResolver(tradingPlanCreateSchema),
    });
    const [creating, startCreate] = useTransition();
    const [pendingActionId, setPendingActionId] = useState<null | string>(null);
    const [pending, startPlanAction] = useTransition();

    const reorder = (orderedIds: string[]) => {
        startPlanAction(async () => {
            applyOptimisticChange((current) =>
                reorderPlans(current, orderedIds),
            );
            try {
                await reorderTradingPlans({ orderedIds });
            } catch (error) {
                reportActionFailure(error, t('requestFailures.reorder'));
            }
        });
    };

    const create = (values: TradingPlanCreateInput) => {
        startCreate(async () => {
            try {
                await createTradingPlan({ name: values.name });
            } catch (error) {
                reportActionFailure(error, t('requestFailures.create'));
            }
        });
    };

    const setActive = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            applyOptimisticChange((current) => activatePlan(current, planId));
            try {
                await setActiveTradingPlan({ planId });
            } catch (error) {
                reportActionFailure(error, t('requestFailures.activate'));
            }
        });
    };

    const clone = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            try {
                await cloneTradingPlan({ planId });
            } catch (error) {
                reportActionFailure(error, t('requestFailures.duplicate'));
            }
        });
    };

    const remove = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            try {
                await deleteTradingPlan({ planId });
            } catch (error) {
                reportActionFailure(error, t('requestFailures.delete'));
            }
        });
    };

    return (
        <>
            {!isPending && (
                <DashboardActions>
                    <Button onClick={() => setNewDialogOpen(true)}>
                        <Plus />
                        {t('new')}
                    </Button>
                </DashboardActions>
            )}
            {!isPending && displayedPlans.length === 0 ? (
                <DefaultTradingPlanSetup>
                    <PendingTradingPlans />
                </DefaultTradingPlanSetup>
            ) : (
                <>
                    <div
                        aria-hidden
                        className={cn(
                            'hidden h-10 items-center gap-x-3 border-b border-line text-xs font-medium text-ink-muted md:grid',
                            PLAN_COLUMNS_CLASS,
                        )}
                    >
                        <span>{t('plan')}</span>
                        <span>{t('status')}</span>
                        <span>{t('updated')}</span>
                    </div>
                    <Sortable
                        getItemLabel={(id) =>
                            displayedPlans.find((plan) => plan.id === id)
                                ?.name ?? t('plan')
                        }
                        onValueChange={reorder}
                        value={displayedPlans.map((plan) => plan.id)}
                    >
                        <SortableContent asChild>
                            <ul className="m-0 list-none p-0">
                                {isPending &&
                                    Array.from(
                                        { length: PENDING_PLAN_ROWS },
                                        (_, index) => (
                                            <PendingPlanRow key={index} />
                                        ),
                                    )}
                                {displayedPlans.map((p) => (
                                    <SortablePlanRow
                                        canDelete={displayedPlans.length > 1}
                                        key={p.id}
                                        onActivate={setActive}
                                        onClone={clone}
                                        onDelete={remove}
                                        pending={pending}
                                        pendingActionId={pendingActionId}
                                        plan={p}
                                    />
                                ))}
                            </ul>
                        </SortableContent>
                    </Sortable>
                </>
            )}

            <Dialog onOpenChange={setNewDialogOpen} open={newDialogOpen}>
                <FormDialog
                    description={t('newDescription')}
                    form={newPlanForm}
                    onCancel={() => setNewDialogOpen(false)}
                    onSubmit={create}
                    pending={creating}
                    pendingLabel={t('creating')}
                    submitLabel={t('create')}
                    title={t('newTitle')}
                >
                    <FormTextField
                        control={newPlanForm.control}
                        label={t('name')}
                        name="name"
                        placeholder={t('namePlaceholder')}
                    />
                </FormDialog>
            </Dialog>
        </>
    );
}

function reorderPlans(
    plans: TradingPlanRow[],
    orderedIds: string[],
): TradingPlanRow[] {
    const position = new Map(orderedIds.map((id, index) => [id, index]));
    return plans.toSorted(
        (a, b) =>
            (position.get(a.id) ?? plans.length) -
            (position.get(b.id) ?? plans.length),
    );
}

function SortablePlanRow({
    canDelete,
    onActivate,
    onClone,
    onDelete,
    pending,
    pendingActionId,
    plan,
}: {
    canDelete: boolean;
    onActivate: (id: string) => void;
    onClone: (id: string) => void;
    onDelete: (id: string) => void;
    pending: boolean;
    pendingActionId: null | string;
    plan: TradingPlanRow;
}) {
    const { format, t } = useText('profile.plans');
    const href = withQuery(routes.profile.tradingPlans, { plan: plan.id });
    const isActionPending = pending && pendingActionId === plan.id;
    const isClient = useIsClient();

    return (
        <SortableItem asChild value={plan.id}>
            <li
                className={cn(
                    PLAN_ROW_CLASS,
                    'transition-colors hover:bg-muted data-dragging:z-10 motion-reduce:transition-none',
                )}
                data-state={plan.isActive ? 'active' : undefined}
            >
                <div className="flex min-w-0 items-center gap-1">
                    <SortableItemHandle asChild>
                        <Button
                            aria-label={t('reorder', { name: plan.name })}
                            className="relative z-1 -ml-2 touch-none text-ink-muted"
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                        >
                            <GripVertical />
                        </Button>
                    </SortableItemHandle>
                    <Link
                        className="truncate font-medium text-ink focus-camel after:absolute after:inset-0"
                        href={href}
                    >
                        {plan.name}
                    </Link>
                </div>
                <div>{plan.isActive && <Badge>{t('active')}</Badge>}</div>
                <p className={PLAN_DATE_CLASS}>
                    <span className="md:sr-only">{t('updated')} </span>
                    {isClient ? (
                        format.dateTime(plan.updatedAt)
                    ) : (
                        <SkeletonText className="w-32" />
                    )}
                </p>
                <div className="relative z-1 justify-self-end">
                    <RowActionsMenu
                        actions={[
                            linkRowAction({
                                href,
                                icon: Pencil,
                                label: t('edit'),
                            }),
                            ...(plan.isActive
                                ? []
                                : [
                                      {
                                          icon: Check,
                                          isDisabled: isActionPending,
                                          kind: RowActionKind.Select,
                                          label: t('activate'),
                                          onSelect: () => onActivate(plan.id),
                                      } satisfies RowAction,
                                  ]),
                            {
                                icon: Copy,
                                isDisabled: isActionPending,
                                kind: RowActionKind.Select,
                                label: t('duplicate'),
                                onSelect: () => onClone(plan.id),
                            },
                            deleteRowAction({
                                description: t('deleteDescription'),
                                isDisabled: !canDelete,
                                onDelete: () => onDelete(plan.id),
                                title: t('deleteTitle', { name: plan.name }),
                            }),
                        ]}
                        label={plan.name}
                    />
                </div>
            </li>
        </SortableItem>
    );
}

function usePlanToast(): void {
    const t = useTranslations('profile.plans');
    const router = useRouter();
    const pathname = usePathname();
    const searchParameters = useSearchParams();
    const toastedReference = useRef<null | string>(null);

    useEffect(() => {
        const success = searchParameters.get('success');
        const error = searchParameters.get('error');
        const successKey = success ? PLAN_SUCCESSES[success] : undefined;
        const failureKey = error ? PLAN_FAILURES[error] : undefined;
        if (!successKey && !failureKey) {
            toastedReference.current = null;
            return;
        }

        const key = searchParameters.toString();
        if (toastedReference.current === key) return;
        toastedReference.current = key;

        if (successKey) toast.success(t(`successes.${successKey}`));
        if (failureKey) toast.error(t(`failures.${failureKey}`));

        const sp = new URLSearchParams(key);
        if (successKey) sp.delete('success');
        if (failureKey) sp.delete('error');
        router.replace(sameOriginRoute(pathname, sp.toString()), {
            scroll: false,
        });
    }, [searchParameters, router, pathname, t]);
}
