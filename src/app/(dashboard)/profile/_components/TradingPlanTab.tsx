'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    Copy,
    GripVertical,
    Pencil,
    Plus,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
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

import { DefaultTradingPlanSetup } from '~/app/(app)/trade-checklist/_components/DefaultTradingPlanSetup';
import { DashboardActions } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { BlockableLink } from '~/components/NavigationBlocker';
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
import {
    Sortable,
    SortableContent,
    SortableItem,
    SortableItemHandle,
} from '~/components/ui/sortable';
import { useIsClient } from '~/components/useIsClient';
import { formatDisplayDateTime } from '~/lib/format';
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

const PLAN_TOAST_MESSAGES: Record<string, string> = {
    plan_activated: 'Active plan switched.',
    plan_cloned: 'Plan cloned.',
    plan_created: 'Plan created.',
    plan_deleted: 'Plan deleted.',
    plan_saved: 'Plan saved.',
};

const PLAN_TOAST_ERRORS: Record<string, string> = {
    plan_last_remaining: 'You must keep at least one trading plan.',
    plan_name_required: 'Plan name is required.',
    plan_not_found: 'Plan not found.',
};

const PLAN_COLUMNS_CLASS =
    'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,2fr)_2rem]';

export function TradingPlanTab({ plans }: { plans: TradingPlanRow[] }) {
    const editingId = useSearchParams().get('plan');
    const editing = plans.find((plan) => plan.id === editingId);
    usePlanToast();

    return (
        <div className="app-profile__trading-plans">
            <DashboardActions>
                {editing !== undefined && (
                    <Button asChild variant="ghost">
                        <BlockableLink href={routes.profile.tradingPlans}>
                            <ArrowLeft />
                            All plans
                        </BlockableLink>
                    </Button>
                )}
                <Button asChild variant="outline">
                    <BlockableLink href={routes.tradeChecklist.index}>
                        Run checklist
                        <ArrowUpRight />
                    </BlockableLink>
                </Button>
            </DashboardActions>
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

function PlanList({ plans }: { plans: TradingPlanRow[] }) {
    type PlanListChange = (plans: TradingPlanRow[]) => TradingPlanRow[];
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
                reportActionFailure(
                    error,
                    'The new order of the plans could not be saved.',
                );
            }
        });
    };

    const create = (values: TradingPlanCreateInput) => {
        startCreate(async () => {
            try {
                await createTradingPlan({ name: values.name });
            } catch (error) {
                reportActionFailure(error, 'The plan could not be created.');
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
                reportActionFailure(error, 'The plan could not be activated.');
            }
        });
    };

    const clone = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            try {
                await cloneTradingPlan({ planId });
            } catch (error) {
                reportActionFailure(error, 'The plan could not be duplicated.');
            }
        });
    };

    const remove = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            try {
                await deleteTradingPlan({ planId });
            } catch (error) {
                reportActionFailure(error, 'The plan could not be deleted.');
            }
        });
    };

    return (
        <>
            <DashboardActions>
                <Button onClick={() => setNewDialogOpen(true)}>
                    <Plus />
                    New plan
                </Button>
            </DashboardActions>
            {displayedPlans.length === 0 ? (
                <DefaultTradingPlanSetup />
            ) : (
                <>
                    <div
                        aria-hidden
                        className={cn(
                            'hidden h-10 items-center gap-x-3 border-b border-line text-xs font-medium text-ink-muted md:grid',
                            PLAN_COLUMNS_CLASS,
                        )}
                    >
                        <span>Plan</span>
                        <span>Status</span>
                        <span>Updated</span>
                    </div>
                    <Sortable
                        getItemLabel={(id) =>
                            displayedPlans.find((plan) => plan.id === id)
                                ?.name ?? 'Plan'
                        }
                        onValueChange={reorder}
                        value={displayedPlans.map((plan) => plan.id)}
                    >
                        <SortableContent asChild>
                            <ul className="m-0 list-none p-0">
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
                    description="Starts from the default config; you can tune it after."
                    form={newPlanForm}
                    onCancel={() => setNewDialogOpen(false)}
                    onSubmit={create}
                    pending={creating}
                    pendingLabel="Creating…"
                    submitLabel="Create"
                    title="New trading plan"
                >
                    <FormTextField
                        control={newPlanForm.control}
                        label="Name"
                        name="name"
                        placeholder="Funded plan"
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
    const href = withQuery(routes.profile.tradingPlans, { plan: plan.id });
    const isActionPending = pending && pendingActionId === plan.id;
    const isClient = useIsClient();

    return (
        <SortableItem asChild value={plan.id}>
            <li
                className={cn(
                    'app-profile__plan-row',
                    'relative grid min-h-13 grid-cols-[minmax(0,1fr)_auto_2rem] items-center gap-x-3 border-b border-line-faint bg-ground py-2 data-dragging:z-10 transition-colors hover:bg-surface motion-reduce:transition-none',
                    PLAN_COLUMNS_CLASS,
                )}
                data-state={plan.isActive ? 'active' : undefined}
            >
                <div className="flex min-w-0 items-center gap-1">
                    <SortableItemHandle asChild>
                        <Button
                            aria-label={`Reorder ${plan.name}`}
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
                <div>{plan.isActive && <Badge>Active</Badge>}</div>
                <p className="m-0 type-dashboard-detail text-ink-muted tabular-nums max-md:order-last max-md:col-span-full max-md:pl-7">
                    <span className="md:sr-only">Updated </span>
                    {isClient ? formatDisplayDateTime(plan.updatedAt) : null}
                </p>
                <div className="relative z-1 justify-self-end">
                    <RowActionsMenu
                        actions={[
                            linkRowAction({
                                href,
                                icon: Pencil,
                                label: 'Edit',
                            }),
                            ...(plan.isActive
                                ? []
                                : [
                                      {
                                          icon: Check,
                                          isDisabled: isActionPending,
                                          kind: RowActionKind.Select,
                                          label: 'Activate',
                                          onSelect: () => onActivate(plan.id),
                                      } satisfies RowAction,
                                  ]),
                            {
                                icon: Copy,
                                isDisabled: isActionPending,
                                kind: RowActionKind.Select,
                                label: 'Duplicate',
                                onSelect: () => onClone(plan.id),
                            },
                            deleteRowAction({
                                description:
                                    'Saved assessments referencing this plan keep their snapshotted config. Only the plan template is removed.',
                                isDisabled: !canDelete,
                                onDelete: () => onDelete(plan.id),
                                title: `Delete “${plan.name}”?`,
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
    const router = useRouter();
    const pathname = usePathname();
    const searchParameters = useSearchParams();
    const toastedReference = useRef<null | string>(null);

    useEffect(() => {
        const success = searchParameters.get('success');
        const error = searchParameters.get('error');
        const successMessage = success ? PLAN_TOAST_MESSAGES[success] : null;
        const errorMessage = error ? PLAN_TOAST_ERRORS[error] : null;
        if (!successMessage && !errorMessage) {
            toastedReference.current = null;
            return;
        }

        const key = searchParameters.toString();
        if (toastedReference.current === key) return;
        toastedReference.current = key;

        if (successMessage) toast.success(successMessage);
        if (errorMessage) toast.error(errorMessage);

        const sp = new URLSearchParams(key);
        if (successMessage) sp.delete('success');
        if (errorMessage) sp.delete('error');
        router.replace(sameOriginRoute(pathname, sp.toString()), {
            scroll: false,
        });
    }, [searchParameters, router, pathname]);
}
