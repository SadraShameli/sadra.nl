'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type {
    ConfluenceKey,
    TimeWindow,
    TradingPlanConfig,
    TradingPlanRow,
} from '~/lib/trading/types';

import { ProfileFormFooter } from '~/app/[locale]/(dashboard)/profile/_components/ProfileFormFooter';
import { DefaultedPlanNotice } from '~/components/DefaultedPlanNotice';
import { FormNumberField, FormTextField } from '~/components/FormFields';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { PanelSubheading } from '~/components/PanelSubheading';
import { reportActionFailure } from '~/components/reportActionFailure';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CheckboxCard, SwitchCard } from '~/components/ToggleCard';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { FieldError, FieldRow } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Slider } from '~/components/ui/slider';
import {
    Sortable,
    SortableContent,
    SortableItem,
    SortableItemHandle,
} from '~/components/ui/sortable';
import { TimeInput } from '~/components/ui/time-input';
import { useText } from '~/lib/i18n/useText';
import {
    planEditorSchema,
    type UpdateTradingPlanInput,
} from '~/lib/schemas/trading';
import { updateTradingPlan } from '~/lib/trading/actions';
import {
    confluenceGroups,
    knockoutRules,
    weightCategories,
} from '~/lib/trading/defaults';
import { liquidityHint, liquidityLabel } from '~/lib/trading/labels';
import { cn } from '~/lib/utilities';

export function PlanEditor({ plan }: { plan: TradingPlanRow }) {
    const { format, t } = useText('profile.planEditor');
    const checklist = useText('tradeChecklist');
    const [pending, startTransition] = useTransition();

    const form = useForm<UpdateTradingPlanInput>({
        defaultValues: {
            config: plan.config,
            name: plan.name,
            planId: plan.id,
        },
        resolver: zodResolver(planEditorSchema),
    });

    useBlockNavigationWhile(form.formState.isDirty);

    const windowErrors = form.formState.errors.config?.windows;
    const config = useWatch({ control: form.control, name: 'config' });

    const updateConfig = <K extends keyof TradingPlanConfig>(
        key: K,
        value: TradingPlanConfig[K],
    ) =>
        form.setValue(
            'config',
            { ...form.getValues('config'), [key]: value },
            { shouldDirty: true, shouldValidate: true },
        );

    const reorderWindows = (orderedIds: string[]) =>
        updateConfig(
            'windows',
            config.windows.toSorted(
                (a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id),
            ),
        );

    const isGroupComplete = (items: readonly ConfluenceKey[]) =>
        items.every((item) => config.setup.allowedConfluences.includes(item));

    const weightsSum = Object.values(config.weights).reduce((a, b) => a + b, 0);
    const isWeightsValid = Math.abs(weightsSum - 100) < 0.01;

    const normalizeWeights = () => {
        if (weightsSum === 0) return;
        const scale = 100 / weightsSum;
        const next = Object.fromEntries(
            Object.entries(config.weights).map(([k, v]) => [
                k,
                Math.round(v * scale),
            ]),
        ) as TradingPlanConfig['weights'];
        const remainder = 100 - Object.values(next).reduce((a, b) => a + b, 0);
        const firstKey = Object.keys(next)[0] as keyof typeof next;
        next[firstKey] += remainder;
        updateConfig('weights', next);
    };

    const onSubmit = form.handleSubmit((values) => {
        if (!isWeightsValid) {
            toast.error(t('weightsSum'));
            return;
        }
        const saved = { ...values, name: values.name.trim() };
        startTransition(async () => {
            try {
                await updateTradingPlan(saved);
            } catch (error) {
                reportActionFailure(error, t('saveFailed'));
            }
        });
    });

    return (
        <form
            className="app-profile__plan-editor flex flex-col gap-6"
            noValidate
            onSubmit={onSubmit}
        >
            <DefaultedPlanNotice plan={plan} />
            <ToolPanel title={checklist.t('shared.plan')}>
                <FormTextField
                    control={form.control}
                    label={t('name')}
                    name="name"
                    placeholder={t('namePlaceholder')}
                />
            </ToolPanel>

            <ToolPanel description={t('windowsNote')} title={t('windows')}>
                <div
                    className={cn(
                        'app-profile__plan-windows',
                        'flex flex-col gap-3',
                    )}
                >
                    <Sortable
                        getItemLabel={(id) =>
                            config.windows.find((w) => w.id === id)?.label ??
                            t('unnamedWindow')
                        }
                        onValueChange={reorderWindows}
                        value={config.windows.map((w) => w.id)}
                    >
                        <SortableContent className="border-b border-line-faint">
                            {config.windows.map((w, index) => (
                                <SortableWindowRow
                                    canDelete={config.windows.length > 1}
                                    errors={windowErrors?.[index]}
                                    key={w.id}
                                    onChange={(patch) =>
                                        updateConfig(
                                            'windows',
                                            config.windows.map((win, index_) =>
                                                index_ === index
                                                    ? {
                                                          ...win,
                                                          ...patch,
                                                      }
                                                    : win,
                                            ),
                                        )
                                    }
                                    onDelete={() =>
                                        updateConfig(
                                            'windows',
                                            config.windows.filter(
                                                (_, index_) => index_ !== index,
                                            ),
                                        )
                                    }
                                    window={w}
                                />
                            ))}
                        </SortableContent>
                    </Sortable>
                    <div>
                        <Button
                            onClick={() =>
                                updateConfig('windows', [
                                    ...config.windows,
                                    {
                                        end: '00:30',
                                        id: `w${Date.now()}`,
                                        label: t('newWindow'),
                                        start: '00:00',
                                    },
                                ])
                            }
                            size="sm"
                            type="button"
                            variant="outline"
                        >
                            <Plus /> {t('addWindow')}
                        </Button>
                    </div>
                </div>
            </ToolPanel>

            <ToolPanel title={t('risk')}>
                <FieldRow columns={3} isPairedOnPhone>
                    <FormNumberField
                        control={form.control}
                        label={t('fundedRisk')}
                        name="config.risk.fundedDollars"
                        placeholder="250"
                    />
                    <FormNumberField
                        control={form.control}
                        label={t('evalRisk')}
                        name="config.risk.evalDollars"
                        placeholder="500"
                    />
                    <FormNumberField
                        control={form.control}
                        isInteger
                        label={t('maxTrades')}
                        name="config.risk.maxTradesPerWindow"
                        placeholder="1"
                    />
                </FieldRow>
            </ToolPanel>

            <ToolPanel title={t('setup')}>
                <FieldRow isPairedOnPhone>
                    <FormNumberField
                        control={form.control}
                        label={t('minimumRewardRisk')}
                        name="config.setup.minRR"
                        placeholder="2"
                    />
                    <FormNumberField
                        control={form.control}
                        isInteger
                        label={t('requiredPdArrays')}
                        name="config.setup.requiredPdArrays"
                        placeholder="3"
                    />
                </FieldRow>
            </ToolPanel>

            <ToolPanel title={t('confluences')}>
                <div
                    className={cn(
                        'app-profile__plan-confluences',
                        'flex flex-col gap-3',
                    )}
                >
                    <div className="flex flex-col gap-5">
                        {confluenceGroups(checklist).map((group) => (
                            <div
                                className="flex flex-col gap-2"
                                key={group.label}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <PanelSubheading>
                                        {group.label}
                                    </PanelSubheading>
                                    <Button
                                        onClick={() => {
                                            const outsideGroup =
                                                config.setup.allowedConfluences.filter(
                                                    (x: ConfluenceKey) =>
                                                        !group.items.includes(
                                                            x,
                                                        ),
                                                );
                                            updateConfig('setup', {
                                                ...config.setup,
                                                allowedConfluences:
                                                    isGroupComplete(group.items)
                                                        ? outsideGroup
                                                        : [
                                                              ...outsideGroup,
                                                              ...group.items,
                                                          ],
                                            });
                                        }}
                                        size="sm"
                                        type="button"
                                        variant="ghost"
                                    >
                                        {t(
                                            isGroupComplete(group.items)
                                                ? 'clearAll'
                                                : 'selectAll',
                                        )}
                                    </Button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                                    {group.items.map((c) => {
                                        const isActive =
                                            config.setup.allowedConfluences.includes(
                                                c,
                                            );
                                        return (
                                            <CheckboxCard
                                                checked={isActive}
                                                description={liquidityHint(
                                                    checklist,
                                                    c,
                                                )}
                                                id={`plan-confluence-${c}`}
                                                key={c}
                                                label={liquidityLabel(
                                                    checklist,
                                                    c,
                                                )}
                                                onCheckedChange={(isChecked) =>
                                                    updateConfig('setup', {
                                                        ...config.setup,
                                                        allowedConfluences:
                                                            isChecked
                                                                ? [
                                                                      ...config
                                                                          .setup
                                                                          .allowedConfluences,
                                                                      c,
                                                                  ]
                                                                : config.setup.allowedConfluences.filter(
                                                                      (
                                                                          x: ConfluenceKey,
                                                                      ) =>
                                                                          x !==
                                                                          c,
                                                                  ),
                                                    })
                                                }
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </ToolPanel>

            <ToolPanel title={t('weights')}>
                <div
                    className={cn(
                        'app-profile__plan-weights',
                        'flex flex-col gap-3',
                    )}
                >
                    <div className="flex">
                        <Badge>
                            {t('weightsTotal', {
                                total: format.number(weightsSum, 0),
                            })}
                        </Badge>
                    </div>
                    <div className="grid gap-x-10 gap-y-5 md:grid-cols-2">
                        {weightCategories(checklist).map(
                            ({ hint, key, label }) => (
                                <div className="flex flex-col gap-2" key={key}>
                                    <div className="flex items-center justify-between">
                                        <LabelWithInfo
                                            info={hint}
                                            label={label}
                                        />
                                        <span className="text-sm text-foreground tabular-nums">
                                            {config.weights[key]}
                                        </span>
                                    </div>
                                    <Slider
                                        max={40}
                                        min={0}
                                        onValueChange={([v = 0]) =>
                                            updateConfig('weights', {
                                                ...config.weights,
                                                [key]: v,
                                            })
                                        }
                                        step={1}
                                        value={[config.weights[key]]}
                                    />
                                </div>
                            ),
                        )}
                    </div>
                    {!isWeightsValid && (
                        <StatusRow
                            actions={
                                <Button
                                    onClick={normalizeWeights}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                >
                                    {t('normalize')}
                                </Button>
                            }
                            title={t('weightsOff', {
                                total: format.number(weightsSum, 0),
                            })}
                            tone={StatusTone.Warn}
                        />
                    )}
                </div>
            </ToolPanel>

            <ToolPanel title={t('knockouts')}>
                <div
                    className={cn(
                        'app-profile__plan-knockouts',
                        'flex flex-col gap-3',
                    )}
                >
                    <div className="grid gap-2 md:grid-cols-2">
                        {knockoutRules(checklist).map((rule) => (
                            <SwitchCard
                                checked={config.knockouts[rule.key]}
                                id={`plan-knockout-${rule.key}`}
                                key={rule.key}
                                label={rule.label}
                                onCheckedChange={(isChecked) =>
                                    updateConfig('knockouts', {
                                        ...config.knockouts,
                                        [rule.key]: isChecked,
                                    })
                                }
                            />
                        ))}
                    </div>
                </div>
            </ToolPanel>

            <ProfileFormFooter
                isDirty={form.formState.isDirty}
                isPending={pending}
                isSticky
                onCancel={() => form.reset()}
            />
        </form>
    );
}

function SortableWindowRow({
    canDelete,
    errors,
    onChange,
    onDelete,
    window,
}: {
    canDelete: boolean;
    errors:
        | Partial<Record<keyof TimeWindow, { readonly message?: string }>>
        | undefined;
    onChange: (patch: Partial<TimeWindow>) => void;
    onDelete: () => void;
    window: TimeWindow;
}) {
    const t = useTranslations('profile.planEditor');
    return (
        <SortableItem
            className="relative flex flex-col gap-2 border-t border-line-faint bg-card py-2.5 data-dragging:z-10 md:flex-row md:flex-wrap md:items-center"
            value={window.id}
        >
            <div className="flex items-center gap-2 md:contents">
                <SortableItemHandle asChild>
                    <Button
                        aria-label={t('reorderWindow', { label: window.label })}
                        className="shrink-0 touch-none text-ink-muted"
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                    >
                        <GripVertical />
                    </Button>
                </SortableItemHandle>
                <Input
                    aria-invalid={errors?.label !== undefined}
                    aria-label={t('windowName')}
                    className="min-w-0 flex-1"
                    onChange={(event) =>
                        onChange({ label: event.target.value })
                    }
                    placeholder={t('windowLabel')}
                    value={window.label}
                />
                <Button
                    aria-label={t('deleteWindow', { label: window.label })}
                    className="shrink-0 md:order-last"
                    disabled={!canDelete}
                    onClick={onDelete}
                    size="icon"
                    type="button"
                    variant="destructive-ghost"
                >
                    <Trash2 className="size-4" />
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 md:contents">
                <TimeInput
                    aria-label={t('startTime')}
                    className="md:w-24 md:flex-none"
                    onValueChange={(start) => onChange({ start })}
                    value={window.start}
                />
                <TimeInput
                    aria-label={t('endTime')}
                    className="md:w-24 md:flex-none"
                    onValueChange={(end) => onChange({ end })}
                    value={window.end}
                />
            </div>
            <FieldError
                className="md:order-last"
                errors={[errors?.label, errors?.start, errors?.end]}
            />
        </SortableItem>
    );
}
