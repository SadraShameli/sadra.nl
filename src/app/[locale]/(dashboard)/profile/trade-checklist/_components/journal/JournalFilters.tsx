'use client';

import { X } from 'lucide-react';
import { useMemo } from 'react';

import {
    gradeText,
    MENTAL_FLAGS,
    type MentalFlag,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { Button } from '~/components/ui/button';
import { FilterIsoDateRange } from '~/components/ui/filter-iso-date-range';
import { FilterMultiSelect } from '~/components/ui/filter-multi-select';
import { useText } from '~/lib/i18n/useText';
import { OUTCOME_VALUES, SETUP_TYPE_VALUES } from '~/lib/trading/types';

export interface JournalFilterState {
    dateFrom: null | string;
    dateTo: null | string;
    grades: string[];
    mentalFlags: MentalFlag[];
    outcomes: string[];
    planIds: string[];
    query: null | string;
    setupTypes: string[];
    windowIds: string[];
}

export const GRADES: readonly string[] = [
    'A+',
    'A',
    'A-',
    'B+',
    'B',
    'B-',
    'C+',
    'C',
    'C-',
    'D',
    'F',
];

const GRADE_OPTIONS = GRADES.map((value) => ({
    label: gradeText(value),
    value,
}));

interface FilterProperties {
    readonly onChange: (state: JournalFilterState) => void;
    readonly state: JournalFilterState;
}

interface JournalFiltersProperties extends FilterProperties {
    plans: { id: string; name: string }[];
    rows: { planSnapshotWindows: { id: string; label: string }[] }[];
}

export function isJournalFiltered(state: JournalFilterState): boolean {
    return (
        state.grades.length > 0 ||
        state.outcomes.length > 0 ||
        state.windowIds.length > 0 ||
        state.setupTypes.length > 0 ||
        state.mentalFlags.length > 0 ||
        state.planIds.length > 0 ||
        (state.query !== null && state.query.length > 0) ||
        state.dateFrom !== null ||
        state.dateTo !== null
    );
}

export function JournalDateFilter({ onChange, state }: FilterProperties) {
    const { t } = useText('tradeChecklist');
    const change = ({
        from,
        to,
    }: {
        readonly from: null | string;
        readonly to: null | string;
    }) => onChange({ ...state, dateFrom: from, dateTo: to });
    return (
        <>
            {(state.dateFrom !== null || state.dateTo !== null) && (
                <Button
                    aria-label={t('journal.clearDate')}
                    onClick={() => change({ from: null, to: null })}
                    size="icon"
                    type="button"
                    variant="ghost"
                >
                    <X />
                </Button>
            )}
            <FilterIsoDateRange
                align="end"
                label={t('journal.when')}
                onChange={change}
                placeholder={t('journal.anyDate')}
                value={{ from: state.dateFrom, to: state.dateTo }}
            />
        </>
    );
}

export function JournalFilters({
    onChange,
    plans,
    rows,
    state,
}: JournalFiltersProperties) {
    const { t } = useText('tradeChecklist');
    const windowOptions = useMemo(() => {
        const seen = new Map<string, string>();
        for (const r of rows) {
            for (const w of r.planSnapshotWindows) {
                if (!seen.has(w.id)) seen.set(w.id, w.label);
            }
        }
        return [...seen].map(([value, label]) => ({ label, value }));
    }, [rows]);

    return (
        <>
            <FilterMultiSelect
                label={t('shared.grade')}
                onChange={(grades) => onChange({ ...state, grades })}
                options={GRADE_OPTIONS}
                placeholder={t('journal.allGrades')}
                selected={state.grades}
            />
            <FilterMultiSelect
                label={t('shared.outcome')}
                onChange={(outcomes) => onChange({ ...state, outcomes })}
                options={OUTCOME_VALUES.map((value) => ({
                    label: t(`labels.outcomes.${value}`),
                    value,
                }))}
                placeholder={t('journal.allOutcomes')}
                selected={state.outcomes}
            />
            <FilterMultiSelect
                label={t('journal.mentalFlag')}
                onChange={(mentalFlags) => onChange({ ...state, mentalFlags })}
                options={MENTAL_FLAGS.map((value) => ({
                    label: t(`labels.mentalFlags.${value}`),
                    value,
                }))}
                placeholder={t('journal.anyMentalFlag')}
                selected={state.mentalFlags}
            />
            <FilterMultiSelect
                label={t('shared.setupType')}
                onChange={(setupTypes) => onChange({ ...state, setupTypes })}
                options={SETUP_TYPE_VALUES.map((value) => ({
                    label: t(`labels.setupTypes.${value}`),
                    value,
                }))}
                placeholder={t('journal.allSetupTypes')}
                selected={state.setupTypes}
            />
            {windowOptions.length > 0 && (
                <FilterMultiSelect
                    label={t('journal.window')}
                    onChange={(windowIds) => onChange({ ...state, windowIds })}
                    options={windowOptions}
                    placeholder={t('journal.allWindows')}
                    selected={state.windowIds}
                />
            )}
            {plans.length > 1 && (
                <FilterMultiSelect
                    label={t('shared.plan')}
                    onChange={(planIds) => onChange({ ...state, planIds })}
                    options={plans.map(({ id, name }) => ({
                        label: name,
                        value: id,
                    }))}
                    placeholder={t('shared.allPlans')}
                    selected={state.planIds}
                />
            )}
        </>
    );
}
