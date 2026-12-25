'use client';

import {
    type ReactNode,
    useEffect,
    useEffectEvent,
    useRef,
    useState,
} from 'react';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { Field, FieldDescription, FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Locale } from '~/lib/i18n/Locale';
import {
    readTypedNumber,
    TypedNumberShape,
    writeTypedNumber,
} from '~/lib/i18n/typedNumber';
import { useLocaleFormat } from '~/lib/i18n/useText';

import {
    groupedNumberList,
    withoutGrouping,
    withoutListGrouping,
} from './numberRule';

interface CheckedFieldProperties {
    readonly children?: ReactNode;
    readonly describedBy?: string;
    readonly end?: ReactNode;
    readonly error?: null | string;
    readonly hint?: ReactNode;
    readonly id: string;
    readonly info?: ReactNode;
    readonly isDisabled?: boolean;
    readonly isOptional?: boolean;
    readonly isWhole?: boolean;
    readonly label: string;
    readonly onTextChange: (canonical: string) => void;
    readonly placeholder?: string;
    readonly shape?: TypedNumberShape;
    readonly text: string;
}

interface Draft {
    readonly canonical: string;
    readonly isGrouped: boolean;
    readonly typed: string;
}

const GROUP_SEPARATOR: Readonly<Record<Locale, string>> = {
    [Locale.Dutch]: '.',
    [Locale.English]: ',',
};

export function CheckedField({
    children,
    describedBy,
    end,
    error = null,
    hint,
    id,
    info,
    isDisabled = false,
    isOptional = false,
    isWhole = false,
    label,
    onTextChange,
    placeholder,
    shape = TypedNumberShape.Single,
    text,
}: CheckedFieldProperties) {
    const format = useLocaleFormat();
    const [draft, setDraft] = useState<Draft | null>(null);
    const [isFocused, setIsFocused] = useState(false);
    const isSingle = shape === TypedNumberShape.Single;
    const plain = writeTypedNumber(format.locale, text, shape);
    const isGroupable =
        isSingle && text.trim() !== '' && Number.isFinite(Number(text));
    const isEditing = draft !== null && isSameNumberText(draft.canonical, text);
    const shown = isEditing
        ? draft.typed
        : isGroupable
          ? format.exact(Number(text))
          : isSingle || isFocused
            ? plain
            : groupedNumberList(format, text);
    const isShownGrouped = isEditing ? draft.isGrouped : isGroupable;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const descriptions = [
        describedBy,
        hint === undefined || error !== null ? undefined : hintId,
        error === null ? undefined : errorId,
    ].filter((description) => description !== undefined);
    const readTyped = (typed: string) => {
        const separator = GROUP_SEPARATOR[format.locale];
        const isGrouped = isShownGrouped && typed.includes(separator);
        const plainText = isGrouped
            ? typed.replaceAll(separator, '')
            : format.locale === Locale.English
              ? (isSingle ? withoutGrouping : withoutListGrouping)(typed)
              : typed;
        const canonical = readTypedNumber(format.locale, plainText, shape);
        setDraft({ canonical, isGrouped, typed });
        onTextChange(canonical);
    };
    const inputReference = useRef<HTMLInputElement>(null);
    const readEarlyTyping = useEffectEvent(() => {
        const typed = inputReference.current?.value ?? shown;
        if (typed !== shown) readTyped(typed);
    });
    useEffect(() => {
        readEarlyTyping();
    }, []);
    const input = (
        <Input
            aria-describedby={
                descriptions.length === 0 ? undefined : descriptions.join(' ')
            }
            aria-invalid={error !== null || undefined}
            autoComplete="off"
            disabled={isDisabled}
            id={id}
            inputMode={isSingle ? (isWhole ? 'numeric' : 'decimal') : undefined}
            onBlur={() => {
                setDraft(null);
                setIsFocused(false);
            }}
            onChange={({ target }) => readTyped(target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder={placeholder}
            ref={inputReference}
            type="text"
            value={shown}
        />
    );
    return (
        <Field data-disabled={isDisabled} data-invalid={error !== null}>
            <LabelWithInfo
                htmlFor={id}
                info={info}
                isOptional={isOptional}
                label={label}
            />
            {end === undefined ? (
                input
            ) : (
                <div className="flex items-center gap-2">
                    {input}
                    {end}
                </div>
            )}
            {children}
            {hint === undefined || error !== null ? null : (
                <FieldDescription id={hintId}>{hint}</FieldDescription>
            )}
            {error === null ? null : (
                <FieldError id={errorId}>{error}</FieldError>
            )}
        </Field>
    );
}

function isSameNumberText(left: string, right: string): boolean {
    return (
        left === right ||
        (left.trim() !== '' &&
            right.trim() !== '' &&
            Number(left) === Number(right))
    );
}
