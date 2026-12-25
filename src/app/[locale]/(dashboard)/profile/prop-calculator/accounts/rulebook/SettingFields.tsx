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

export type RulebookControl = Control<RulebookFormValues>;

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
    name,
}: {
    control: RulebookControl;
    footer?: ReactNode;
    isHintShown?: boolean;
    name: TextFieldName;
}) {
    const text = useText('propAccountPages.rulebook');
    const id = useId();
    const copy = textFieldCopy(text, name);
    const spec = TEXT_FIELDS[name];
    const standard = spec.read(DEFAULT_FORM_VALUES);
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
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
                                ? text.t(
                                      name.startsWith('alerts.')
                                          ? 'empty.off'
                                          : 'empty.notSet',
                                  )
                                : undefined
                        }
                    />
                    {(isHintShown ||
                        fieldState.invalid ||
                        footer !== undefined ||
                        standard !== '') && (
                        <SettingNotes
                            error={fieldState.error}
                            hint={isHintShown ? copy.hint : undefined}
                        >
                            {standard !== '' && (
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
                                    standard={settingValueText(
                                        text,
                                        spec.kind,
                                        standard,
                                    )}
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
        <div className="flex min-h-6 items-start gap-1 text-sm/6 text-ink-muted">
            <span className={cn(isOwnShown && 'font-medium text-ink')}>
                {t(isOwnShown ? 'standard.own' : 'standard.same', {
                    standard,
                })}
            </span>
            {isOwnShown && (
                <Button
                    aria-label={t('standard.use', { label, standard })}
                    className="relative size-6 before:absolute before:-inset-2"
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
