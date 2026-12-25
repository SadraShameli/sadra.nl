'use client';

import { type ReactNode, useEffect, useEffectEvent, useRef } from 'react';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { Field, FieldDescription, FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Locale } from '~/lib/i18n/Locale';
import {
    TypedNumberShape,
    withoutEnglishGrouping,
    writeTypedNumber,
} from '~/lib/i18n/typedNumber';
import { useFieldEditing } from '~/lib/i18n/useFieldEditing';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { useTypedNumberDraft } from '~/lib/i18n/useTypedNumberDraft';

import { groupedNumberList, withoutListGrouping } from './numberRule';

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
    const { draft, forget, notePaste, readEdit } = useTypedNumberDraft(
        format.locale,
        shape,
    );
    const editing = useFieldEditing();
    const isSingle = shape === TypedNumberShape.Single;
    const plain = writeTypedNumber(format.locale, text, shape);
    const isGroupable =
        isSingle && text.trim() !== '' && Number.isFinite(Number(text));
    const plainCanonical = (canonical: string) =>
        format.locale === Locale.English
            ? (isSingle ? withoutEnglishGrouping : withoutListGrouping)(
                  canonical,
              )
            : canonical;
    const isDrafted =
        draft !== null &&
        isSameNumberText(plainCanonical(draft.canonical), text);
    const shown = isDrafted
        ? draft.typed
        : editing.isEditing
          ? plain
          : isGroupable
            ? format.exact(Number(text))
            : isSingle
              ? plain
              : groupedNumberList(format, text);
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const descriptions = [
        describedBy,
        hint === undefined || error !== null ? undefined : hintId,
        error === null ? undefined : errorId,
    ].filter((description) => description !== undefined);
    const readTyped = (typed: string) => {
        editing.start();
        onTextChange(plainCanonical(readEdit(typed, shown, text).canonical));
    };
    const inputReference = useRef<HTMLInputElement>(null);
    const readEarlyTyping = useEffectEvent(() => {
        const input = inputReference.current;
        if (input === null) return;
        if (input.value !== shown) readTyped(input.value);
        else if (input === document.activeElement) editing.start();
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
                forget();
                editing.end();
            }}
            onChange={({ target }) => readTyped(target.value)}
            onFocus={editing.focus}
            onPaste={notePaste}
            onPointerDown={editing.press}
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
