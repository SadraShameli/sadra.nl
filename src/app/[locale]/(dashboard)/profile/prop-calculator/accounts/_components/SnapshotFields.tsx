'use client';

import { useId, useState } from 'react';

import { StatusRow, StatusTone } from '~/components/StatusRow';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldRow,
} from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { WarningNote } from '~/components/WarningNote';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    AccountTracking,
    type SnapshotField,
    SnapshotFieldRequirement,
    type SnapshotFieldRule,
    SnapshotInputKind,
} from '~/lib/prop-accounts';
import { snapshotFieldLabel } from '~/lib/prop-accounts/snapshots';
import { cn } from '~/lib/utilities';

import { type AccountDetailText } from './AccountDetailText';
import { QueryErrorNotice } from './QueryErrorNotice';
import { RequirementLabel } from './RequirementLabel';
import {
    ledgerOnlySnapshotRules,
    type SnapshotFieldIssue,
    type SnapshotFormValues,
} from './snapshotFieldRules';

export enum SnapshotHintDisplay {
    Inline = 'inline',
    Popover = 'popover',
}

const FULL_ROW = 4;
const THIRD = 'md:col-span-2';
const HALF = 'md:col-span-3';

interface SnapshotFieldsEntry {
    readonly areOptionalFieldsFolded?: boolean;
    readonly fieldWarnings: readonly SnapshotFieldIssue[];
    readonly formIssues: readonly string[];
    readonly formWarnings: readonly string[];
    readonly hasLedgerOnlyNotice?: boolean;
    readonly hintDisplay?: SnapshotHintDisplay;
    readonly idPrefix?: string;
    readonly isReadOnly?: boolean;
    readonly issues: readonly SnapshotFieldIssue[];
    readonly labelOf?: (field: SnapshotField) => string;
    readonly noteOf?: (field: SnapshotField) => null | string;
    readonly onChange: (field: SnapshotField, value: string) => void;
    readonly unfoldedFields?: ReadonlySet<SnapshotField>;
    readonly values: SnapshotFormValues;
}

type SnapshotFieldsProperties = SnapshotFieldsEntry &
    (
        | {
              readonly rules: readonly SnapshotFieldRule[];
              readonly tracking?: AccountTracking.Modeled;
          }
        | {
              readonly rules?: never;
              readonly tracking: AccountTracking.LedgerOnly;
          }
    );

export function SnapshotFields(properties: SnapshotFieldsProperties) {
    const text = useText('propAccountDetail');
    const { t, writeError } = text;
    const accountsText = useText('propAccounts');
    const [isUnfolded, setIsUnfolded] = useState(false);
    const optionalId = useId();
    const {
        areOptionalFieldsFolded = false,
        fieldWarnings,
        formIssues,
        formWarnings,
        hasLedgerOnlyNotice = true,
        hintDisplay = SnapshotHintDisplay.Inline,
        idPrefix,
        isReadOnly = false,
        issues,
        labelOf = (field) => snapshotFieldLabel(accountsText, field),
        noteOf,
        onChange,
        unfoldedFields,
        values,
    } = properties;
    const idRoot = idPrefix === undefined ? 'snapshot' : `snapshot-${idPrefix}`;
    const isLedgerOnly = properties.tracking === AccountTracking.LedgerOnly;
    const rules = isLedgerOnly ? ledgerOnlySnapshotRules() : properties.rules;
    const issueByField = new Map(
        issues.map((issue) => [issue.field, issue.message]),
    );
    const warningByField = new Map(
        fieldWarnings.map((warning) => [warning.field, warning.message]),
    );
    const visible = rules.filter(
        (rule) => rule.requirement !== SnapshotFieldRequirement.Hidden,
    );
    const isFolded = (rule: SnapshotFieldRule) =>
        areOptionalFieldsFolded &&
        rule.requirement === SnapshotFieldRequirement.Optional &&
        unfoldedFields?.has(rule.field) !== true;
    const shown = visible.filter((rule) => !isFolded(rule));
    const folded = visible.filter(isFolded);
    const isOptionalOpen =
        isUnfolded ||
        folded.some(
            ({ field }) => issueByField.has(field) || warningByField.has(field),
        );
    const fieldOf = (rule: SnapshotFieldRule, width?: string) => {
        const id = `${idRoot}-${rule.field}`;
        const issue = issueByField.get(rule.field);
        const warning = warningByField.get(rule.field);
        const hintId = `${id}-hint`;
        const errorId = `${id}-error`;
        const warningId = `${id}-warning`;
        const hint =
            rule.hint === null
                ? null
                : accountsText.t(`snapshotHint.${rule.hint}`);
        const inlineHint =
            hintDisplay === SnapshotHintDisplay.Inline ? hint : null;
        const popoverHint =
            hintDisplay === SnapshotHintDisplay.Popover ? hint : null;
        const note = noteOf?.(rule.field) ?? null;
        const noteId = `${id}-note`;
        const describedBy = [
            note === null ? null : noteId,
            inlineHint === null || issue !== undefined ? null : hintId,
            issue === undefined ? null : errorId,
            warning === undefined ? null : warningId,
        ]
            .filter((part) => part !== null)
            .join(' ');
        return (
            <Field
                className={width}
                data-invalid={issue !== undefined}
                key={rule.field}
            >
                <div>
                    <FieldLabel
                        className="inline after:content-['\00a0']"
                        htmlFor={id}
                    >
                        <RequirementLabel
                            label={labelOf(rule.field)}
                            requirement={requirementText(
                                text,
                                rule.requirement,
                            )}
                        />
                    </FieldLabel>
                    {popoverHint !== null && (
                        <InfoPopover
                            className="align-[-0.15em]"
                            title={labelOf(rule.field)}
                        >
                            {popoverHint}
                        </InfoPopover>
                    )}
                </div>
                {rule.input === SnapshotInputKind.Date ? (
                    <IsoDatePicker
                        aria-describedby={
                            describedBy === '' ? undefined : describedBy
                        }
                        aria-invalid={issue !== undefined}
                        disabled={isReadOnly}
                        id={id}
                        onChange={(isoDate) => {
                            onChange(rule.field, isoDate);
                        }}
                        value={values[rule.field]}
                    />
                ) : (
                    <TypedNumberInput
                        aria-describedby={
                            describedBy === '' ? undefined : describedBy
                        }
                        aria-invalid={issue !== undefined}
                        id={id}
                        inputMode={inputModeOf(rule.input)}
                        isGrouped={rule.input === SnapshotInputKind.Money}
                        onChange={(value) => {
                            if (isReadOnly) return;
                            onChange(rule.field, value);
                        }}
                        readOnly={isReadOnly}
                        unit={
                            rule.input === SnapshotInputKind.Money
                                ? TypedNumberUnit.Dollar
                                : undefined
                        }
                        value={values[rule.field]}
                    />
                )}
                {issue !== undefined && (
                    <FieldError id={errorId}>{issue}</FieldError>
                )}
                {inlineHint !== null && issue === undefined && (
                    <FieldDescription id={hintId}>
                        {inlineHint}
                    </FieldDescription>
                )}
                {note !== null && (
                    <FieldDescription id={noteId}>{note}</FieldDescription>
                )}
                {warning !== undefined && (
                    <WarningNote className="text-sm/normal" id={warningId}>
                        {writeError(warning)}
                    </WarningNote>
                )}
            </Field>
        );
    };
    return (
        <div className="app-prop-accounts__snapshot-fields flex flex-col gap-4">
            {isLedgerOnly && hasLedgerOnlyNotice && (
                <p className="text-sm text-muted-foreground">
                    {t('form.snapshot.ledgerOnlyNotice')}
                </p>
            )}
            {formIssues.length > 0 && (
                <QueryErrorNotice
                    items={formIssues.map((message) => ({
                        key: message,
                        text: message,
                    }))}
                    title={t('form.snapshot.misfit')}
                />
            )}
            {formWarnings.length > 0 && (
                <StatusRow
                    detail={formWarnings.map((message, index) => (
                        <span className="block" key={String(index)}>
                            {writeError(message)}
                        </span>
                    ))}
                    title={t('form.snapshot.check')}
                    tone={StatusTone.Warn}
                />
            )}
            {shown.length === FULL_ROW ? (
                <FieldRow columns={FULL_ROW}>
                    {shown.map((rule) => fieldOf(rule))}
                </FieldRow>
            ) : (
                <FieldRow className="md:grid-cols-6">
                    {shown.map((rule, index) =>
                        fieldOf(rule, fieldWidthOf(index, shown.length)),
                    )}
                </FieldRow>
            )}
            {folded.length > 0 && (
                <>
                    <Button
                        aria-controls={optionalId}
                        aria-expanded={isOptionalOpen}
                        className="self-start"
                        onClick={() => {
                            setIsUnfolded(!isUnfolded);
                        }}
                        size="sm"
                        type="button"
                        variant="outline"
                    >
                        {isOptionalOpen
                            ? t('form.snapshot.hideOptional')
                            : t('form.snapshot.showOptional', {
                                  count: folded.length,
                              })}
                    </Button>
                    <FieldRow
                        className={cn(
                            'md:grid-cols-6',
                            !isOptionalOpen && 'hidden',
                        )}
                        id={optionalId}
                        onFocus={() => {
                            setIsUnfolded(true);
                        }}
                    >
                        {folded.map((rule, index) =>
                            fieldOf(rule, fieldWidthOf(index, folded.length)),
                        )}
                    </FieldRow>
                </>
            )}
        </div>
    );
}

function fieldWidthOf(index: number, count: number): string {
    const left = count % 3;
    const halves = left === 1 ? FULL_ROW : left;
    return index >= count - halves ? HALF : THIRD;
}

function inputModeOf(input: SnapshotInputKind): 'decimal' | 'numeric' | 'text' {
    switch (input) {
        case SnapshotInputKind.Count: {
            return 'numeric';
        }
        case SnapshotInputKind.Date: {
            return 'text';
        }
        case SnapshotInputKind.Money: {
            return 'decimal';
        }
    }
}

function requirementText(
    { t }: AccountDetailText,
    requirement: SnapshotFieldRequirement,
): string | undefined {
    switch (requirement) {
        case SnapshotFieldRequirement.Hidden:
        case SnapshotFieldRequirement.Required: {
            return undefined;
        }
        case SnapshotFieldRequirement.OneOf: {
            return t('shared.requirement.oneOf');
        }
        case SnapshotFieldRequirement.Optional: {
            return t('shared.requirement.optional');
        }
    }
}
