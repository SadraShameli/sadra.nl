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
import { SettingsSection } from '~/components/dashboard';
import { DefaultedPlanNotice } from '~/components/DefaultedPlanNotice';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { PanelSubheading } from '~/components/PanelSubheading';
import { reportActionFailure } from '~/components/reportActionFailure';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CheckboxCard, SwitchCard } from '~/components/ToggleCard';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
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
    type UpdateTradingPlanInput,
    updateTradingPlanInputSchema,
} from '~/lib/schemas/trading';
import { updateTradingPlan } from '~/lib/trading/actions';
import {
    confluenceGroups,
    knockoutRules,
    weightCategories,
} from '~/lib/trading/defaults';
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
        resolver: zodResolver(updateTradingPlanInputSchema),
    });

    useBlockNavigationWhile(form.formState.isDirty);

    const name = useWatch({ control: form.control, name: 'name' });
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
        <form className="app-profile__plan-editor" onSubmit={onSubmit}>
            <DefaultedPlanNotice plan={plan} />
            <SettingsSection
                description={plan.isActive ? t('activeNote') : undefined}
                title={t('nameTitle')}
            >
                <div
                    className={cn(
                        'app-profile__plan-name',
                        'flex flex-col gap-3',
                    )}
                >
                    <Label htmlFor="planName">{t('name')}</Label>
                    <Input
                        id="planName"
                        placeholder={t('namePlaceholder')}
                        {...form.register('name')}
                    />
                </div>
            </SettingsSection>

            <SettingsSection title={t('windows')}>
                <div
                    className={cn(
                        'app-profile__plan-windows',
                        'flex flex-col gap-3',
                    )}
                >
                    <Sortable
                        getItemLabel={(id) =>
                            config.windows.find((w) => w.id === id)?.label ??
                            t('window')
                        }
                        onValueChange={reorderWindows}
                        value={config.windows.map((w) => w.id)}
                    >
                        <SortableContent className="border-b border-line-faint">
                            {config.windows.map((w, index) => (
                                <SortableWindowRow
                                    canDelete={config.windows.length > 1}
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
                    <div className="md:flex md:justify-end">
                        <Button
                            className="w-full md:w-auto"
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
                            <Plus className="mr-1 size-4" /> {t('addWindow')}
                        </Button>
                    </div>
                </div>
            </SettingsSection>

            <SettingsSection title={t('risk')}>
                <div
                    className={cn(
                        'app-profile__plan-risk',
                        'flex flex-col gap-3',
                    )}
                >
                    <div className="grid gap-x-4 gap-y-5 md:grid-cols-3">
                        <div>
                            <Label className="text-sm" htmlFor="fundedR">
                                {t('fundedRisk')}
                            </Label>
                            <Input
                                className="mt-2 tabular-nums"
                                id="fundedR"
                                onChange={(event) =>
                                    updateConfig('risk', {
                                        ...config.risk,
                                        fundedDollars: Number(
                                            event.target.value,
                                        ),
                                    })
                                }
                                type="number"
                                value={config.risk.fundedDollars}
                            />
                        </div>
                        <div>
                            <Label className="text-sm" htmlFor="evalR">
                                {t('evalRisk')}
                            </Label>
                            <Input
                                className="mt-2 tabular-nums"
                                id="evalR"
                                onChange={(event) =>
                                    updateConfig('risk', {
                                        ...config.risk,
                                        evalDollars: Number(event.target.value),
                                    })
                                }
                                type="number"
                                value={config.risk.evalDollars}
                            />
                        </div>
                        <div>
                            <Label className="text-sm" htmlFor="maxT">
                                {t('maxTrades')}
                            </Label>
                            <Input
                                className="mt-2 tabular-nums"
                                id="maxT"
                                onChange={(event) =>
                                    updateConfig('risk', {
                                        ...config.risk,
                                        maxTradesPerWindow: Number(
                                            event.target.value,
                                        ),
                                    })
                                }
                                type="number"
                                value={config.risk.maxTradesPerWindow}
                            />
                        </div>
                    </div>
                </div>
            </SettingsSection>

            <SettingsSection title={t('setup')}>
                <div
                    className={cn(
                        'app-profile__plan-setup',
                        'flex flex-col gap-3',
                    )}
                >
                    <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
                        <div>
                            <Label className="text-sm" htmlFor="minRR">
                                {t('minimumRewardRisk')}
                            </Label>
                            <Input
                                className="mt-2 tabular-nums"
                                id="minRR"
                                onChange={(event) =>
                                    updateConfig('setup', {
                                        ...config.setup,
                                        minRR: Number(event.target.value),
                                    })
                                }
                                step="0.1"
                                type="number"
                                value={config.setup.minRR}
                            />
                        </div>
                        <div>
                            <Label className="text-sm" htmlFor="pdC">
                                {t('requiredPdArrays')}
                            </Label>
                            <Input
                                className="mt-2 tabular-nums"
                                id="pdC"
                                onChange={(event) =>
                                    updateConfig('setup', {
                                        ...config.setup,
                                        requiredPdArrays: Number(
                                            event.target.value,
                                        ),
                                    })
                                }
                                type="number"
                                value={config.setup.requiredPdArrays}
                            />
                        </div>
                    </div>
                </div>
            </SettingsSection>

            <SettingsSection title={t('confluences')}>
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
                                                id={`plan-confluence-${c}`}
                                                key={c}
                                                label={c}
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
            </SettingsSection>

            <SettingsSection title={t('weights')}>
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
            </SettingsSection>

            <SettingsSection title={t('knockouts')}>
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
                                className="md:last:odd:col-span-2"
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
            </SettingsSection>

            <ProfileFormFooter
                isDirty={form.formState.isDirty}
                isPending={pending}
                isSaveDisabled={!isWeightsValid || !name.trim()}
                isSticky
                onCancel={() => form.reset()}
            />
        </form>
    );
}

function SortableWindowRow({
    canDelete,
    onChange,
    onDelete,
    window,
}: {
    canDelete: boolean;
    onChange: (patch: Partial<TimeWindow>) => void;
    onDelete: () => void;
    window: TimeWindow;
}) {
    const t = useTranslations('profile.planEditor');
    return (
        <SortableItem
            className="relative flex flex-col gap-2 border-t border-line-faint bg-ground py-2.5 data-dragging:z-10 md:flex-row md:items-center"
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
                    aria-label={t('windowName')}
                    className="flex-1"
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
                    variant="ghost"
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
        </SortableItem>
    );
}
