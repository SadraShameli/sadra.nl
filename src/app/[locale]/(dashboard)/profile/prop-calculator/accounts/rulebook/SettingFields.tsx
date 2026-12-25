'use client';

import { RotateCcw } from 'lucide-react';
import { type ReactNode, useId } from 'react';
import {
    type Control,
    Controller,
    type ControllerRenderProps,
    type FieldPathByValue,
    type FieldError as FormFieldError,
} from 'react-hook-form';

import {
    StoredSelectValue,
    useAreStoredValuesPending,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/StoredFormValues';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { ToolPanel } from '~/components/ToolPanel';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import { Field, FieldDescription, FieldError } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import {
    type ChoiceFieldName,
    comparableText,
    DEFAULT_FORM_VALUES,
    FieldKind,
    type HazardFieldName,
    type RulebookFormValues,
    settingValueText,
    TEXT_FIELDS,
    textFieldCopy,
    type TextFieldName,
    typedShapeOf,
    typedUnitOf,
} from './rulebookFormValues';

export enum SettingLayout {
    Row = 'row',
    Stacked = 'stacked',
}

export type RulebookControl = Control<RulebookFormValues>;

const EXAMPLE_BY_KIND: Partial<Record<FieldKind, string>> = {
    [FieldKind.Count]: '2',
    [FieldKind.Money]: '500',
};

const LAYOUT_CLASS: Readonly<Record<SettingLayout, string | undefined>> = {
    [SettingLayout.Row]:
        'grid grid-cols-[minmax(0,1fr)_7rem] items-start gap-x-4 gap-y-1 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_10rem] [&>:nth-child(2)]:row-span-2',
    [SettingLayout.Stacked]: undefined,
};

export function ChoiceField<TValue extends string>({
    className,
    control,
    info,
    label,
    labelOf,
    name,
    options,
    standard,
}: {
    className?: string;
    control: RulebookControl;
    info?: ReactNode;
    label: string;
    labelOf: (value: TValue) => string;
    name: ChoiceFieldName & FieldPathByValue<RulebookFormValues, TValue>;
    options: readonly TValue[];
    standard: TValue;
}) {
    const id = useId();
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => {
                const value =
                    options.find((option) => option === field.value) ??
                    standard;
                return (
                    <Field
                        className={className}
                        data-invalid={fieldState.invalid}
                    >
                        <LabelWithInfo htmlFor={id} info={info} label={label} />
                        <Select onValueChange={field.onChange} value={value}>
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={id}
                                ref={field.ref}
                            >
                                <StoredSelectValue>
                                    {labelOf(value)}
                                </StoredSelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {options.map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {labelOf(option)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {fieldState.invalid ? (
                            <FieldError errors={[fieldState.error]} />
                        ) : (
                            <StandardNote
                                isOwn={value !== standard}
                                label={label}
                                onUseStandard={() => {
                                    field.onChange(standard);
                                }}
                                standard={labelOf(standard)}
                            />
                        )}
                    </Field>
                );
            }}
        />
    );
}

export function SectionCard({
    children,
    description,
    info,
    isComputing = false,
    title,
}: {
    children: ReactNode;
    description?: string;
    info?: ReactNode;
    isComputing?: boolean;
    title: string;
}) {
    return (
        <ToolPanel
            contentClassName="gap-4"
            description={description}
            info={info}
            isComputing={isComputing}
            title={title}
        >
            {children}
        </ToolPanel>
    );
}

export function SettingInput({
    field,
    id,
    isInvalid,
    kind,
    placeholder,
}: {
    field: ControllerRenderProps<
        RulebookFormValues,
        HazardFieldName | TextFieldName
    >;
    id: string;
    isInvalid: boolean;
    kind: FieldKind;
    placeholder?: string;
}) {
    const isPending = useAreStoredValuesPending();
    return (
        <TypedNumberInput
            aria-invalid={isInvalid}
            id={id}
            inputMode={kind === FieldKind.Count ? 'numeric' : 'decimal'}
            isGrouped={kind === FieldKind.Money}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
            placeholder={isPending ? undefined : placeholder}
            ref={field.ref}
            shape={typedShapeOf(kind)}
            unit={typedUnitOf(kind)}
            value={isPending ? '' : field.value}
        />
    );
}

export function TextField({
    control,
    footer,
    isHintShown = false,
    layout = SettingLayout.Stacked,
    name,
}: {
    control: RulebookControl;
    footer?: ReactNode;
    isHintShown?: boolean;
    layout?: SettingLayout;
    name: TextFieldName;
}) {
    const text = useText('propAccountPages.rulebook');
    const id = useId();
    const copy = textFieldCopy(text, name);
    const spec = TEXT_FIELDS[name];
    const standard = spec.read(DEFAULT_FORM_VALUES);
    const emptyText = text.t(
        name.startsWith('alerts.') ? 'empty.off' : 'empty.notSet',
    );
    const hasStandard = standard !== '' || spec.isOptional;
    const example = EXAMPLE_BY_KIND[spec.kind];
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field
                    className={LAYOUT_CLASS[layout]}
                    data-invalid={fieldState.invalid}
                >
                    <LabelWithInfo
                        htmlFor={id}
                        info={isHintShown ? undefined : copy.hint}
                        label={copy.label}
                    />
                    <SettingInput
                        field={field}
                        id={id}
                        isInvalid={fieldState.invalid}
                        kind={spec.kind}
                        placeholder={
                            spec.isOptional
                                ? emptyText
                                : example === undefined
                                  ? undefined
                                  : text.t('empty.example', { value: example })
                        }
                    />
                    {(isHintShown ||
                        fieldState.invalid ||
                        footer !== undefined ||
                        hasStandard) && (
                        <SettingNotes
                            error={fieldState.error}
                            hint={isHintShown ? copy.hint : undefined}
                        >
                            {hasStandard && (
                                <StandardNote
                                    isOwn={
                                        comparableText(
                                            spec.kind,
                                            field.value,
                                        ) !==
                                        comparableText(spec.kind, standard)
                                    }
                                    label={copy.label}
                                    onUseStandard={() => {
                                        field.onChange(standard);
                                    }}
                                    standard={
                                        standard === ''
                                            ? emptyText.toLowerCase()
                                            : settingValueText(
                                                  text,
                                                  spec.kind,
                                                  standard,
                                              )
                                    }
                                />
                            )}
                            {footer}
                        </SettingNotes>
                    )}
                </Field>
            )}
        />
    );
}

function SettingNotes({
    children,
    error,
    hint,
}: {
    children: ReactNode;
    error: FormFieldError | undefined;
    hint: string | undefined;
}) {
    return (
        <div className="flex flex-col gap-1">
            {error === undefined ? (
                hint !== undefined && (
                    <FieldDescription className="mt-0!">
                        {hint}
                    </FieldDescription>
                )
            ) : (
                <FieldError errors={[error]} />
            )}
            {children}
        </div>
    );
}

function StandardNote({
    isOwn,
    label,
    onUseStandard,
    standard,
}: {
    isOwn: boolean;
    label: string;
    onUseStandard: () => void;
    standard: string;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const isPending = useAreStoredValuesPending();
    const isOwnShown = isOwn && !isPending;
    return (
        <div className="min-h-6 text-sm/6 text-ink-muted">
            <span className={cn(isOwnShown && 'pr-7 font-medium text-ink')}>
                {t(isOwnShown ? 'standard.own' : 'standard.same', {
                    standard,
                })}
            </span>
            {isOwnShown && (
                <Button
                    aria-label={t('standard.use', { label, standard })}
                    className="relative -my-1.5 -ml-6 size-6 align-middle before:absolute before:-inset-2"
                    onClick={onUseStandard}
                    size="icon-xs"
                    title={t('standard.use', { label, standard })}
                    type="button"
                    variant="ghost"
                >
                    <RotateCcw />
                </Button>
            )}
        </div>
    );
}
