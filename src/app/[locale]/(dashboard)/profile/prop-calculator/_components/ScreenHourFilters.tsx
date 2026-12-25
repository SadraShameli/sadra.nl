'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { Field, FieldLabel, FieldRow } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';

import { FoldedFields } from './bankroll/FoldedFields';
import { CheckedField } from './CheckedField';

const EXAMPLE_ACCOUNTS = '3';
const EXAMPLE_HOURS = '4';
const TOP_LIMIT_ALL = 'all';
const TOP_LIMIT_CHOICES: readonly number[] = [3, 5, 10];

export interface ScreenHourFilters {
    readonly accountsPerSessionInput: string;
    readonly hoursPerDayInput: string;
    readonly onAccountsPerSessionChange: (value: string) => void;
    readonly onHoursPerDayChange: (value: string) => void;
    readonly onTopLimitChange: (value: string) => void;
    readonly topLimitInput: string;
}

export function parseAccountsPerSession(text: string): null | number {
    if (text.trim() === '') return null;
    const n = Number(text);
    return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

export function parsePositiveNumber(text: string): null | number {
    if (text.trim() === '') return null;
    const n = Number(text);
    return Number.isFinite(n) && n > 0 ? n : null;
}

export function parseTopLimit(text: string): null | number {
    const n = Number(text);
    return TOP_LIMIT_CHOICES.includes(n) ? n : null;
}

export function ScreenHourInputs({
    accountsPerSessionInput,
    hoursPerDayInput,
    onAccountsPerSessionChange,
    onHoursPerDayChange,
    onTopLimitChange,
    topLimitInput,
}: ScreenHourFilters) {
    const t = useTranslations('propTools.screenHour');
    const id = useId();
    const topLimitOptions = [
        ...TOP_LIMIT_CHOICES.map((choice) => ({
            label: t('top', { count: String(choice) }),
            value: String(choice),
        })),
        { label: t('all'), value: TOP_LIMIT_ALL },
    ];
    const isTopLimitEnabled =
        parsePositiveNumber(hoursPerDayInput) !== null &&
        parseAccountsPerSession(accountsPerSessionInput) !== null;
    const isHoursInvalid =
        hoursPerDayInput.trim() !== '' &&
        parsePositiveNumber(hoursPerDayInput) === null;
    const isAccountsInvalid =
        accountsPerSessionInput.trim() !== '' &&
        parseAccountsPerSession(accountsPerSessionInput) === null;
    return (
        <FoldedFields label={t('more')}>
            <div className="flex flex-col gap-4">
                <p className="m-0 text-sm text-pretty text-ink-muted">
                    {t('hint')}
                </p>
                <FieldRow columns={3} isPairedOnPhone>
                    <CheckedField
                        error={isHoursInvalid ? t('hoursHint') : null}
                        id={`${id}-hours`}
                        label={t('hoursPerDay')}
                        onTextChange={onHoursPerDayChange}
                        placeholder={t('example', { value: EXAMPLE_HOURS })}
                        text={hoursPerDayInput}
                    />
                    <CheckedField
                        error={isAccountsInvalid ? t('accountsHint') : null}
                        id={`${id}-accounts`}
                        isWhole
                        label={t('accountsPerSession')}
                        onTextChange={onAccountsPerSessionChange}
                        placeholder={t('example', { value: EXAMPLE_ACCOUNTS })}
                        text={accountsPerSessionInput}
                    />
                    <Field data-disabled={!isTopLimitEnabled}>
                        <FieldLabel htmlFor={`${id}-top`}>
                            {t('showTop')}
                        </FieldLabel>
                        <Select
                            disabled={!isTopLimitEnabled}
                            onValueChange={onTopLimitChange}
                            value={topLimitInput}
                        >
                            <SelectTrigger id={`${id}-top`}>
                                <SelectValue>
                                    {
                                        topLimitOptions.find(
                                            (option) =>
                                                option.value === topLimitInput,
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {topLimitOptions.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                </FieldRow>
            </div>
        </FoldedFields>
    );
}

export function useScreenHourFilters(): ScreenHourFilters {
    const [hoursPerDayInput, setHoursPerDayInput] = useState('');
    const [accountsPerSessionInput, setAccountsPerSessionInput] = useState('');
    const [topLimitInput, setTopLimitInput] = useState(TOP_LIMIT_ALL);
    return {
        accountsPerSessionInput,
        hoursPerDayInput,
        onAccountsPerSessionChange: (value) => {
            setAccountsPerSessionInput(value);
            if (parseAccountsPerSession(value) === null) {
                setTopLimitInput(TOP_LIMIT_ALL);
            }
        },
        onHoursPerDayChange: (value) => {
            setHoursPerDayInput(value);
            if (parsePositiveNumber(value) === null) {
                setTopLimitInput(TOP_LIMIT_ALL);
            }
        },
        onTopLimitChange: setTopLimitInput,
        topLimitInput,
    };
}
