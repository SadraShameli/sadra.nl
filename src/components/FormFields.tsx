'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
    type HTMLInputAutoCompleteAttribute,
    type ReactNode,
    useId,
    useState,
} from 'react';
import {
    type Control,
    Controller,
    type ControllerRenderProps,
    type FieldPath,
    type FieldPathByValue,
    type FieldPathValue,
    type FieldValues,
} from 'react-hook-form';

import { Button } from '~/components/ui/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';

export interface FormSelectOption<TValue> {
    readonly label: string;
    readonly value: TValue;
}

interface FieldRequirements {
    readonly covers: (error: string) => boolean;
    readonly list: ReactNode;
}

interface FieldTexts {
    readonly description?: ReactNode;
    readonly isOptional?: boolean;
}

interface FormFieldControl<
    TFieldValues extends FieldValues,
    TName extends FieldPath<TFieldValues>,
> {
    readonly describedBy: string | undefined;
    readonly field: ControllerRenderProps<TFieldValues, TName>;
    readonly id: string;
    readonly isInvalid: boolean;
}

const DISPLAY_SIGNIFICANT_DIGITS = 12;

export function FormControlField<
    TFieldValues extends FieldValues,
    TName extends FieldPath<TFieldValues>,
    TTransformedValues,
>({
    children,
    control,
    description,
    isDisabled = false,
    isOptional = false,
    label,
    name,
    requirements,
}: {
    children: (control: FormFieldControl<TFieldValues, TName>) => ReactNode;
    control: Control<TFieldValues, unknown, TTransformedValues>;
    description?: ReactNode;
    isDisabled?: boolean;
    isOptional?: boolean;
    label: string;
    name: TName;
    requirements?: FieldRequirements;
}) {
    const id = useId();
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const hasHint = description !== undefined || requirements !== undefined;
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => {
                const isInvalid = fieldState.invalid && !isDisabled;
                const isErrorShown =
                    isInvalid &&
                    requirements?.covers(fieldState.error?.message ?? '') !==
                        true;
                return (
                    <Field data-disabled={isDisabled} data-invalid={isInvalid}>
                        <FieldLabel htmlFor={id} isOptional={isOptional}>
                            {label}
                        </FieldLabel>
                        {children({
                            describedBy: describedBy({
                                errorId: isErrorShown ? errorId : undefined,
                                hintId: hasHint ? hintId : undefined,
                            }),
                            field,
                            id,
                            isInvalid,
                        })}
                        {description !== undefined && (
                            <FieldDescription id={hintId}>
                                {description}
                            </FieldDescription>
                        )}
                        {requirements !== undefined && (
                            <div id={hintId}>{requirements.list}</div>
                        )}
                        {isErrorShown && (
                            <FieldError
                                errors={[fieldState.error]}
                                id={errorId}
                            />
                        )}
                    </Field>
                );
            }}
        />
    );
}

export function FormNumberField<
    TFieldValues extends FieldValues,
    TTransformedValues,
>({
    control,
    isDisabled = false,
    isInteger = false,
    label,
    max,
    min,
    name,
    onValueChange,
    placeholder,
    scale = 1,
    ...texts
}: FieldTexts & {
    control: Control<TFieldValues, unknown, TTransformedValues>;
    isDisabled?: boolean;
    isInteger?: boolean;
    label: string;
    max?: number;
    min?: number;
    name: FieldPathByValue<TFieldValues, null | number | undefined>;
    onValueChange?: (value: number) => void;
    placeholder?: string;
    scale?: number;
}) {
    return (
        <FormControlField
            control={control}
            isDisabled={isDisabled}
            label={label}
            name={name}
            {...texts}
        >
            {({ describedBy: describedById, field, id, isInvalid }) => (
                <Input
                    aria-describedby={describedById}
                    aria-invalid={isInvalid}
                    disabled={isDisabled}
                    id={id}
                    inputMode={isInteger ? 'numeric' : 'decimal'}
                    max={max}
                    min={min}
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                        const value =
                            event.target.value === ''
                                ? NaN
                                : Number(event.target.value) / scale;
                        field.onChange(value);
                        onValueChange?.(value);
                    }}
                    placeholder={placeholder}
                    ref={field.ref}
                    step={isInteger ? 1 : 'any'}
                    type="number"
                    value={displayedNumber(field.value, scale)}
                />
            )}
        </FormControlField>
    );
}

export function FormPasswordField<
    TFieldValues extends FieldValues,
    TTransformedValues,
>({
    autoComplete,
    control,
    label,
    name,
    placeholder,
    requirements,
}: {
    autoComplete: 'current-password' | 'new-password';
    control: Control<TFieldValues, unknown, TTransformedValues>;
    label: string;
    name: FieldPathByValue<TFieldValues, string>;
    placeholder?: string;
    requirements?: FieldRequirements;
}) {
    const t = useTranslations('common.passwordField');
    const [isShown, setIsShown] = useState(false);
    const Icon = isShown ? EyeOff : Eye;
    return (
        <FormControlField
            control={control}
            label={label}
            name={name}
            requirements={requirements}
        >
            {({ describedBy, field, id, isInvalid }) => (
                <div className="relative">
                    <Input
                        aria-describedby={describedBy}
                        aria-invalid={isInvalid}
                        autoCapitalize="none"
                        autoComplete={autoComplete}
                        className="pr-11"
                        id={id}
                        name={field.name}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                        placeholder={placeholder}
                        ref={field.ref}
                        spellCheck={false}
                        type={isShown ? 'text' : 'password'}
                        value={String(field.value)}
                    />
                    <Button
                        aria-controls={id}
                        aria-label={t(isShown ? 'hide' : 'show')}
                        className="absolute inset-y-0 right-0 h-full w-11 text-ink-muted hover:bg-transparent hover:text-ink"
                        onClick={() => setIsShown(!isShown)}
                        size="icon"
                        type="button"
                        variant="capsule"
                    >
                        <Icon aria-hidden />
                    </Button>
                </div>
            )}
        </FormControlField>
    );
}

export function FormSelectField<
    TFieldValues extends FieldValues,
    TName extends FieldPath<TFieldValues>,
    TTransformedValues,
>({
    control,
    isDisabled = false,
    keyOf,
    label,
    name,
    onValueChange,
    options,
    placeholder,
    ...texts
}: FieldTexts & {
    control: Control<TFieldValues, unknown, TTransformedValues>;
    isDisabled?: boolean;
    keyOf: (value: FieldPathValue<TFieldValues, TName>) => string;
    label: string;
    name: TName;
    onValueChange?: (value: FieldPathValue<TFieldValues, TName>) => void;
    options: readonly FormSelectOption<FieldPathValue<TFieldValues, TName>>[];
    placeholder?: string;
}) {
    return (
        <FormControlField
            control={control}
            isDisabled={isDisabled}
            label={label}
            name={name}
            {...texts}
        >
            {({ describedBy: describedById, field, id, isInvalid }) => (
                <Select
                    disabled={isDisabled}
                    onValueChange={(key) => {
                        const option = options.find(
                            (candidate) => keyOf(candidate.value) === key,
                        );
                        if (option === undefined) return;
                        field.onChange(option.value);
                        onValueChange?.(option.value);
                    }}
                    value={keyOf(field.value)}
                >
                    <SelectTrigger
                        aria-describedby={describedById}
                        aria-invalid={isInvalid}
                        id={id}
                        onBlur={field.onBlur}
                        ref={field.ref}
                    >
                        <SelectValue placeholder={placeholder}>
                            {
                                options.find(
                                    (candidate) =>
                                        keyOf(candidate.value) ===
                                        keyOf(field.value),
                                )?.label
                            }
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {options.map((option) => (
                            <SelectItem
                                key={keyOf(option.value)}
                                value={keyOf(option.value)}
                            >
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        </FormControlField>
    );
}

export function FormTextField<
    TFieldValues extends FieldValues,
    TTransformedValues,
>({
    autoComplete = 'off',
    control,
    label,
    name,
    placeholder,
    type = 'text',
    ...texts
}: FieldTexts & {
    autoComplete?: HTMLInputAutoCompleteAttribute;
    control: Control<TFieldValues, unknown, TTransformedValues>;
    label: string;
    name: FieldPathByValue<TFieldValues, string>;
    placeholder?: string;
    type?: 'email' | 'text';
}) {
    return (
        <FormControlField
            control={control}
            label={label}
            name={name}
            {...texts}
        >
            {({ describedBy, field, id, isInvalid }) => (
                <Input
                    aria-describedby={describedBy}
                    aria-invalid={isInvalid}
                    autoComplete={autoComplete}
                    id={id}
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={field.onChange}
                    placeholder={placeholder}
                    ref={field.ref}
                    type={type}
                    value={String(field.value)}
                />
            )}
        </FormControlField>
    );
}

function describedBy({
    errorId,
    hintId,
}: {
    readonly errorId: string | undefined;
    readonly hintId: string | undefined;
}): string | undefined {
    const ids = [hintId, errorId].filter((id) => id !== undefined);
    return ids.length === 0 ? undefined : ids.join(' ');
}

function displayedNumber(value: unknown, scale: number): number | string {
    return typeof value === 'number' && Number.isFinite(value)
        ? Number((value * scale).toPrecision(DISPLAY_SIGNIFICANT_DIGITS))
        : '';
}
