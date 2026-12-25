'use client';

import { useState } from 'react';

import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { errorMessage } from '~/lib/errorMessage';
import { useText } from '~/lib/i18n/useText';
import {
    type ExternalFirmName,
    type FirmKey,
    firmKeyId,
    FirmKeyKind,
} from '~/lib/prop-accounts';

import {
    externalFirmNameError,
    firmKeyOfOption,
    LedgerOnlyFirmGroup,
    ledgerOnlyFirmOptions,
} from './externalFirmOptions';

const NEW_FIRM = 'new';

const FIRM_ERROR_ID = 'account-ledger-firm-error';
const NEW_FIRM_ERROR_ID = 'account-new-firm-error';

export type CreateExternalFirm = (name: string) => Promise<ExternalFirmName>;

interface ExternalFirmPickerProperties {
    readonly disabled?: boolean;
    readonly error: null | string;
    readonly externalFirms: readonly ExternalFirmName[];
    readonly onChange: (next: FirmKey | null) => void;
    readonly onCreate: CreateExternalFirm | null;
    readonly value: FirmKey | null;
}

export function ExternalFirmPicker({
    disabled = false,
    error,
    externalFirms,
    onChange,
    onCreate,
    value,
}: ExternalFirmPickerProperties) {
    const { format, t } = useText('propAccountDetail');
    const [isNaming, setIsNaming] = useState(false);
    const [created, setCreated] = useState<readonly ExternalFirmName[]>([]);
    const known = [
        ...externalFirms,
        ...created.filter((firm) =>
            externalFirms.every((listed) => listed.id !== firm.id),
        ),
    ];
    const options = ledgerOnlyFirmOptions(format, known);
    const listError = isNaming ? null : error;
    const errorProperties =
        listError === null
            ? {}
            : { 'aria-describedby': FIRM_ERROR_ID, 'aria-invalid': true };
    return (
        <div className="flex flex-col gap-4">
            <Field data-invalid={listError !== null}>
                <FieldLabel htmlFor="account-ledger-firm">
                    {t('form.plan.firm')}
                </FieldLabel>
                <Select
                    disabled={disabled}
                    onValueChange={(next) => {
                        const isNew = next === NEW_FIRM;
                        const firmKey = firmKeyOfOption(options, next);
                        setIsNaming(isNew);
                        if (isNew || firmKey !== null) onChange(firmKey);
                    }}
                    value={
                        isNaming
                            ? NEW_FIRM
                            : value === null
                              ? ''
                              : firmKeyId(value)
                    }
                >
                    <SelectTrigger
                        id="account-ledger-firm"
                        {...errorProperties}
                    >
                        <SelectValue placeholder={t('form.picker.pick')}>
                            {isNaming
                                ? t('form.picker.newFirm')
                                : value === null
                                  ? undefined
                                  : options.find(
                                        (option) =>
                                            option.value === firmKeyId(value),
                                    )?.label}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {[
                            LedgerOnlyFirmGroup.Own,
                            LedgerOnlyFirmGroup.Listed,
                        ].map((group) => {
                            const inGroup = options.filter(
                                (option) => option.group === group,
                            );
                            return inGroup.length === 0 ? null : (
                                <SelectGroup key={group}>
                                    <SelectLabel>
                                        {t(`form.picker.group.${group}`)}
                                    </SelectLabel>
                                    {inGroup.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            );
                        })}
                        {onCreate !== null && (
                            <SelectGroup>
                                <SelectItem value={NEW_FIRM}>
                                    {t('form.picker.newFirm')}
                                </SelectItem>
                            </SelectGroup>
                        )}
                    </SelectContent>
                </Select>
                {listError !== null && (
                    <FieldError id={FIRM_ERROR_ID}>{listError}</FieldError>
                )}
            </Field>
            {onCreate !== null && isNaming && (
                <NewFirmField
                    externalFirms={known}
                    isRequired={error !== null}
                    onCreate={onCreate}
                    onCreated={(firm) => {
                        setCreated((current) => [...current, firm]);
                        setIsNaming(false);
                        onChange({
                            externalFirmId: firm.id,
                            kind: FirmKeyKind.External,
                        });
                    }}
                />
            )}
        </div>
    );
}

function NewFirmField({
    externalFirms,
    isRequired,
    onCreate,
    onCreated,
}: {
    readonly externalFirms: readonly ExternalFirmName[];
    readonly isRequired: boolean;
    readonly onCreate: CreateExternalFirm;
    readonly onCreated: (firm: ExternalFirmName) => void;
}) {
    const { t } = useText('propAccountDetail');
    const [name, setName] = useState('');
    const [ownProblem, setProblem] = useState<null | string>(null);
    const problem =
        ownProblem ?? (isRequired ? t('form.picker.nameAndAdd') : null);
    const [isCreating, setIsCreating] = useState(false);
    const add = async () => {
        const nameError = externalFirmNameError(name, externalFirms);
        if (nameError !== null) {
            setProblem(nameError);
            return;
        }
        setIsCreating(true);
        try {
            onCreated(await onCreate(name.trim()));
            setName('');
            setProblem(null);
        } catch (error) {
            setProblem(errorMessage(error));
        } finally {
            setIsCreating(false);
        }
    };
    return (
        <Field data-invalid={problem !== null}>
            <FieldLabel htmlFor="account-new-firm">
                {t('form.picker.newFirmName')}
            </FieldLabel>
            <div className="flex gap-2">
                <Input
                    aria-describedby={
                        problem === null ? undefined : NEW_FIRM_ERROR_ID
                    }
                    aria-invalid={problem !== null}
                    autoComplete="off"
                    id="account-new-firm"
                    onChange={(event) => {
                        setProblem(null);
                        setName(event.target.value);
                    }}
                    onKeyDown={(event) => {
                        if (event.key !== 'Enter') return;
                        event.preventDefault();
                        void add();
                    }}
                    value={name}
                />
                <Button
                    disabled={isCreating}
                    id="account-new-firm-add"
                    onClick={() => {
                        void add();
                    }}
                    type="button"
                    variant="outline"
                >
                    {t('form.picker.add')}
                </Button>
            </div>
            {problem !== null && (
                <FieldError id={NEW_FIRM_ERROR_ID}>{problem}</FieldError>
            )}
        </Field>
    );
}
