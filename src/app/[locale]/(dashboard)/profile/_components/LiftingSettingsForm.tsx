'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import { useId, useState } from 'react';
import { type Control, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ProfileFormFooter } from '~/app/[locale]/(dashboard)/profile/_components/ProfileFormFooter';
import { SegmentedSwitch } from '~/components/dashboard';
import { FormNumberField } from '~/components/FormFields';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import {
    Field,
    FieldError,
    FieldLabel,
    FieldSet,
    FieldTitle,
} from '~/components/ui/field';
import { SkeletonText } from '~/components/ui/skeleton';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import { USUAL_BAR_KG, USUAL_PLATES_KG } from '~/lib/lifting/plates';
import {
    settingsFormSchema,
    type SettingsFormValues,
    type UpdateSettingsInput,
} from '~/lib/lifting/schemas';
import {
    UNIT_DISTANCE_VALUES,
    UNIT_LENGTH_VALUES,
    UNIT_WEIGHT_VALUES,
    type UnitWeight,
    WEEK_START_VALUES,
} from '~/lib/lifting/types';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type ChoiceName = 'unitDistance' | 'unitLength' | 'unitWeight' | 'weekStart';
type Settings = RouterOutputs['lifting']['settings']['get'];

const DIRTY = { shouldDirty: true } as const;
const HEAVIEST_PLATE_KG = 100;

export function LiftingSettingsForm({ initial }: { initial: Settings }) {
    const { t } = useText('profile.liftingSettings');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const update = useMutation(
        api.lifting.settings.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => {
                toast.success(t('saved'));
                return Promise.all([
                    queryClient.invalidateQueries(
                        api.lifting.settings.get.pathFilter(),
                    ),
                    queryClient.invalidateQueries(
                        api.lifting.analytics.pathFilter(),
                    ),
                ]);
            },
        }),
    );

    const [saved, setSaved] = useState<SettingsFormValues>(() =>
        settingsFormValuesOf(initial),
    );

    const form = useForm<SettingsFormValues>({
        defaultValues: settingsFormValuesOf(initial),
        resolver: zodResolver(settingsFormSchema),
    });
    const { control } = form;
    const [cancelCount, setCancelCount] = useState(0);

    useBlockNavigationWhile(form.formState.isDirty);
    const unitWeight = useWatch({ control, name: 'unitWeight' });

    const onSubmit = form.handleSubmit((values) => {
        const isPlatesChanged =
            values.availablePlatesKg.length !==
                saved.availablePlatesKg.length ||
            values.availablePlatesKg.some(
                (p, index) => p !== saved.availablePlatesKg[index],
            );
        const diff: UpdateSettingsInput = {
            ...(values.barWeightKg !== saved.barWeightKg && {
                barWeightKg: values.barWeightKg,
            }),
            ...(values.defaultRestSeconds !== saved.defaultRestSeconds && {
                defaultRestSeconds: values.defaultRestSeconds,
            }),
            ...(values.unitDistance !== saved.unitDistance && {
                unitDistance: values.unitDistance,
            }),
            ...(values.unitLength !== saved.unitLength && {
                unitLength: values.unitLength,
            }),
            ...(values.unitWeight !== saved.unitWeight && {
                unitWeight: values.unitWeight,
            }),
            ...(values.weekStart !== saved.weekStart && {
                weekStart: values.weekStart,
            }),
            ...(isPlatesChanged && {
                availablePlatesKg: [...values.availablePlatesKg],
            }),
        };
        update.mutate(diff, {
            onSuccess: () => {
                const next = {
                    ...values,
                    availablePlatesKg: [...values.availablePlatesKg],
                };
                setSaved(next);
                form.reset(next);
            },
        });
    });

    const applyUsualWeights = (unit: UnitWeight) => {
        const isSavedUnit = unit === saved.unitWeight;
        form.setValue(
            'availablePlatesKg',
            isSavedUnit ? saved.availablePlatesKg : [...USUAL_PLATES_KG[unit]],
            { shouldDirty: true, shouldValidate: true },
        );
        form.setValue(
            'barWeightKg',
            isSavedUnit ? saved.barWeightKg : USUAL_BAR_KG[unit],
            { shouldDirty: true, shouldValidate: true },
        );
    };

    return (
        <form className="flex flex-col gap-6" noValidate onSubmit={onSubmit}>
            <FieldsSection className="grid-cols-3" title={t('units')}>
                <ChoiceField
                    control={control}
                    label={t('weight')}
                    name="unitWeight"
                    onChange={(unit) => {
                        form.setValue('unitWeight', unit, DIRTY);
                        applyUsualWeights(unit);
                    }}
                    options={UNIT_WEIGHT_VALUES}
                />
                <ChoiceField
                    control={control}
                    label={t('length')}
                    name="unitLength"
                    onChange={(unit) =>
                        form.setValue('unitLength', unit, DIRTY)
                    }
                    options={UNIT_LENGTH_VALUES}
                />
                <ChoiceField
                    control={control}
                    label={t('distance')}
                    name="unitDistance"
                    onChange={(unit) =>
                        form.setValue('unitDistance', unit, DIRTY)
                    }
                    options={UNIT_DISTANCE_VALUES}
                />
            </FieldsSection>

            <FieldsSection className="md:grid-cols-2" title={t('barAndPlates')}>
                <FormNumberField
                    control={control}
                    label={t('barWeight', { unit: unitWeight })}
                    name="barWeightKg"
                    scale={WeightUnit.toDisplay(1, unitWeight)}
                />
                <PlatesField
                    control={control}
                    key={cancelCount}
                    onChange={(plates) =>
                        form.setValue('availablePlatesKg', plates, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    unitWeight={unitWeight}
                />
            </FieldsSection>

            <FieldsSection className="md:grid-cols-2" title={t('restAndWeek')}>
                <FormNumberField
                    control={control}
                    isInteger
                    label={t('defaultRest')}
                    name="defaultRestSeconds"
                />
                <ChoiceField
                    control={control}
                    label={t('weekStart')}
                    labelOf={(day) => t(`weekStarts.${day}`)}
                    name="weekStart"
                    onChange={(day) => form.setValue('weekStart', day, DIRTY)}
                    options={WEEK_START_VALUES}
                />
            </FieldsSection>
            <ProfileFormFooter
                isDirty={form.formState.isDirty}
                isPending={update.isPending}
                isSticky
                onCancel={() => {
                    form.reset();
                    setCancelCount(cancelCount + 1);
                }}
            />
        </form>
    );
}

function ChoiceField<Name extends ChoiceName>({
    control,
    label,
    labelOf = (value) => value,
    name,
    onChange,
    options,
}: {
    readonly control: Control<SettingsFormValues>;
    readonly label: string;
    readonly labelOf?: (value: SettingsFormValues[Name]) => string;
    readonly name: Name;
    readonly onChange: (value: SettingsFormValues[Name]) => void;
    readonly options: readonly SettingsFormValues[Name][];
}) {
    const isPending = useIsPagePending();
    const value: SettingsFormValues[ChoiceName] = useWatch({ control, name });
    return (
        <Field>
            <FieldTitle>{label}</FieldTitle>
            <SegmentedSwitch
                className="w-fit!"
                label={label}
                onValueChange={onChange}
                options={options.map((option) => ({
                    label: labelOf(option),
                    value: option,
                }))}
                value={
                    isPending
                        ? null
                        : (options.find((option) => option === value) ?? null)
                }
            />
        </Field>
    );
}

function FieldsSection({
    children,
    className,
    title,
}: {
    children: React.ReactNode;
    className: string;
    title: string;
}) {
    const titleId = useId();
    return (
        <ToolPanel title={title} titleId={titleId}>
            <FieldSet
                aria-labelledby={titleId}
                className={cn('grid gap-x-4 gap-y-5', className)}
            >
                {children}
            </FieldSet>
        </ToolPanel>
    );
}

function PlatesField({
    control,
    onChange,
    unitWeight,
}: {
    readonly control: Control<SettingsFormValues>;
    readonly onChange: (platesKg: number[]) => void;
    readonly unitWeight: UnitWeight;
}) {
    const { format, t } = useText('profile.liftingSettings');
    const isPending = useIsPagePending();
    const id = useId();
    const [draft, setDraft] = useState('');
    const [draftError, setDraftError] = useState<string>();
    const plates = useWatch({ control, name: 'availablePlatesKg' });
    const add = () => {
        const weight = Number(draft);
        const plateKg = WeightUnit.fromDisplay(weight, unitWeight);
        if (!(weight > 0) || plateKg > HEAVIEST_PLATE_KG) {
            setDraftError(
                errorText(
                    weight > 0
                        ? 'validation.numberTooLarge'
                        : 'validation.enterPositiveNumber',
                ),
            );
            return;
        }
        setDraft('');
        setDraftError(undefined);
        onChange([...plates, plateKg].toSorted((a, b) => b - a));
    };
    return (
        <>
            <Field aria-labelledby={`${id}-plates`} className="col-span-full">
                <FieldTitle id={`${id}-plates`}>
                    {t('platesPerSide', { unit: unitWeight })}
                </FieldTitle>
                <div className="flex flex-wrap gap-2">
                    {plates.map((plate, index) => {
                        const weight = format.number(
                            WeightUnit.toDisplay(plate, unitWeight),
                        );
                        return (
                            <Button
                                aria-label={t('removePlate', {
                                    unit: unitWeight,
                                    weight,
                                })}
                                className="tabular-nums"
                                key={`${plate}-${index}`}
                                onClick={() => {
                                    onChange(plates.toSpliced(index, 1));
                                }}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                {isPending ? (
                                    <SkeletonText className="w-4" />
                                ) : (
                                    weight
                                )}
                                <X data-icon="inline-end" />
                            </Button>
                        );
                    })}
                </div>
                {plates.length === 0 && (
                    <FieldError>{t('platesMissing')}</FieldError>
                )}
            </Field>
            <Field data-invalid={draftError !== undefined}>
                <FieldLabel htmlFor={`${id}-draft`}>
                    {t('addPlate', { unit: unitWeight })}
                </FieldLabel>
                <div className="flex gap-2">
                    <TypedNumberInput
                        aria-describedby={
                            draftError === undefined ? undefined : `${id}-error`
                        }
                        aria-invalid={draftError !== undefined}
                        id={`${id}-draft`}
                        inputMode="decimal"
                        onChange={(value) => {
                            setDraft(value);
                            setDraftError(undefined);
                        }}
                        onKeyDown={(event) => {
                            if (event.key !== 'Enter') return;
                            event.preventDefault();
                            add();
                        }}
                        value={draft}
                    />
                    <Button onClick={add} type="button" variant="outline">
                        <Plus />
                        {t('add')}
                    </Button>
                </div>
                <FieldError id={`${id}-error`}>{draftError}</FieldError>
            </Field>
        </>
    );
}

function settingsFormValuesOf(settings: Settings): SettingsFormValues {
    return {
        availablePlatesKg: [...settings.availablePlatesKg],
        barWeightKg: WeightUnit.asTyped(
            settings.barWeightKg,
            settings.unitWeight,
        ),
        defaultRestSeconds: settings.defaultRestSeconds,
        unitDistance: settings.unitDistance,
        unitLength: settings.unitLength,
        unitWeight: settings.unitWeight,
        weekStart: settings.weekStart,
    };
}
