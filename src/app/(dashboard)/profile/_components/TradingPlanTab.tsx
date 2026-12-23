'use client';

import {
    closestCenter,
    DndContext,
    type DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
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
                <PlanEditor key={editing.id} plan={editing} />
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

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const oldIndex = displayedPlans.findIndex((p) => p.id === active.id);
        const newIndex = displayedPlans.findIndex((p) => p.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;
        const orderedIds = arrayMove(displayedPlans, oldIndex, newIndex).map(
            (p) => p.id,
        );
        startPlanAction(async () => {
            applyOptimisticChange((current) =>
                reorderPlans(current, orderedIds),
            );
            await reorderTradingPlans({ orderedIds });
        });
    };

    const create = (values: TradingPlanCreateInput) => {
        startCreate(async () => {
            await createTradingPlan({ name: values.name });
            newPlanForm.reset();
        });
    };

    const setActive = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            applyOptimisticChange((current) => activatePlan(current, planId));
            await setActiveTradingPlan({ planId });
        });
    };

    const clone = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            await cloneTradingPlan({ planId });
        });
    };

    const remove = (planId: string) => {
        setPendingActionId(planId);
        startPlanAction(async () => {
            await deleteTradingPlan({ planId });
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
                    <DndContext
                        collisionDetection={closestCenter}
                        id="plans-dnd"
                        onDragEnd={onDragEnd}
                        sensors={sensors}
                    >
                        <SortableContext
                            items={displayedPlans.map((p) => p.id)}
                            strategy={verticalListSortingStrategy}
                        >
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
                        </SortableContext>
                    </DndContext>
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
    const {
        attributes,
        isDragging,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: plan.id });
    const href = withQuery(routes.profile.tradingPlans, { plan: plan.id });
    const isActionPending = pending && pendingActionId === plan.id;
    const isClient = useIsClient();

    const style: React.CSSProperties = {
        opacity: isDragging ? 0.6 : 1,
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : undefined,
    };

    return (
        <li
            className={cn(
                'app-profile__plan-row',
                'relative grid min-h-13 grid-cols-[minmax(0,1fr)_auto_2rem] items-center gap-x-3 border-b border-line-faint bg-ground py-2 transition-colors hover:bg-surface motion-reduce:transition-none',
                PLAN_COLUMNS_CLASS,
            )}
            data-state={plan.isActive ? 'active' : undefined}
            ref={setNodeRef}
            style={style}
        >
            <div className="flex min-w-0 items-center gap-1">
                <Button
                    aria-label={`Reorder ${plan.name}`}
                    className="relative z-1 -ml-2 cursor-grab touch-none text-ink-muted active:cursor-grabbing"
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                    {...attributes}
                    {...listeners}
                >
                    <GripVertical />
                </Button>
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
                        linkRowAction({ href, icon: Pencil, label: 'Edit' }),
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
