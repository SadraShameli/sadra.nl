'use client';

import { StatusRow, StatusTone } from '~/components/StatusRow';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import { Input } from '~/components/ui/input';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import {
    AccountTracking,
    type SnapshotField,
    SnapshotFieldRequirement,
    type SnapshotFieldRule,
    SnapshotInputKind,
} from '~/lib/prop-accounts';
import { snapshotFieldLabel } from '~/lib/prop-accounts/snapshots';

import { type AccountDetailText } from './AccountDetailText';
import { QueryErrorNotice } from './QueryErrorNotice';
import { MONEY_UNIT, RequirementLabel } from './RequirementLabel';
import {
    ledgerOnlySnapshotRules,
    type SnapshotFieldIssue,
    type SnapshotFormValues,
} from './snapshotFieldRules';

export enum SnapshotHintDisplay {
    Inline = 'inline',
    Popover = 'popover',
}

interface SnapshotFieldsEntry {
    readonly fieldWarnings: readonly SnapshotFieldIssue[];
    readonly formIssues: readonly string[];
    readonly formWarnings: readonly string[];
    readonly hintDisplay?: SnapshotHintDisplay;
    readonly idPrefix?: string;
    readonly isReadOnly?: boolean;
    readonly issues: readonly SnapshotFieldIssue[];
    readonly onChange: (field: SnapshotField, value: string) => void;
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
    const {
        fieldWarnings,
        formIssues,
        formWarnings,
        hintDisplay = SnapshotHintDisplay.Inline,
        idPrefix,
        isReadOnly = false,
        issues,
        onChange,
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
    return (
        <div className="app-prop-accounts__snapshot-fields grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {isLedgerOnly && (
                <p className="text-sm text-muted-foreground md:col-span-2 lg:col-span-3">
                    {t('form.snapshot.ledgerOnlyNotice')}
                </p>
            )}
            {formIssues.length > 0 && (
                <QueryErrorNotice
                    className="md:col-span-2 lg:col-span-3"
                    items={formIssues.map((message) => ({
                        key: message,
                        text: message,
                    }))}
                    title={t('form.snapshot.misfit')}
                />
            )}
            {formWarnings.length > 0 && (
                <StatusRow
                    className="md:col-span-2 lg:col-span-3"
                    detail={formWarnings.map((message) => (
                        <span className="block" key={message}>
                            {writeError(message)}
                        </span>
                    ))}
                    title={t('form.snapshot.check')}
                    tone={StatusTone.Warn}
                />
            )}
            {visible.map((rule) => {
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
                const describedBy = [
                    inlineHint === null ? null : hintId,
                    issue === undefined ? null : errorId,
                    warning === undefined ? null : warningId,
                ]
                    .filter((part) => part !== null)
                    .join(' ');
                return (
                    <Field data-invalid={issue !== undefined} key={rule.field}>
                        <div className="flex items-center gap-1.5">
                            <FieldLabel htmlFor={id}>
                                <RequirementLabel
                                    label={snapshotFieldLabel(
                                        accountsText,
                                        rule.field,
                                    )}
                                    requirement={requirementText(
                                        text,
                                        rule.requirement,
                                    )}
                                    unit={
                                        rule.input === SnapshotInputKind.Money
                                            ? MONEY_UNIT
                                            : undefined
                                    }
                                />
                            </FieldLabel>
                            {popoverHint !== null && (
                                <InfoPopover
                                    title={snapshotFieldLabel(
                                        accountsText,
                                        rule.field,
                                    )}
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
                            <Input
                                aria-describedby={
                                    describedBy === '' ? undefined : describedBy
                                }
                                aria-invalid={issue !== undefined}
                                id={id}
                                inputMode={inputModeOf(rule.input)}
                                onChange={(event) => {
                                    if (isReadOnly) return;
                                    onChange(rule.field, event.target.value);
                                }}
                                readOnly={isReadOnly}
                                type="text"
                                value={values[rule.field]}
                            />
                        )}
                        {inlineHint !== null && (
                            <FieldDescription id={hintId}>
                                {inlineHint}
                            </FieldDescription>
                        )}
                        {issue !== undefined && (
                            <FieldError id={errorId}>{issue}</FieldError>
                        )}
                        {warning !== undefined && (
                            <WarningNote
                                className="text-sm/normal"
                                id={warningId}
                            >
                                {writeError(warning)}
                            </WarningNote>
                        )}
                    </Field>
                );
            })}
        </div>
    );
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
): string {
    switch (requirement) {
        case SnapshotFieldRequirement.Hidden: {
            return '';
        }
        case SnapshotFieldRequirement.OneOf: {
            return t('shared.requirement.oneOf');
        }
        case SnapshotFieldRequirement.Optional: {
            return t('shared.requirement.optional');
        }
        case SnapshotFieldRequirement.Required: {
            return t('shared.requirement.required');
        }
    }
}
