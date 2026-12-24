'use client';

import { useMemo } from 'react';

import {
    MENTAL_FLAGS,
    type MentalFlag,
} from '~/app/[locale]/(dashboard)/trade-checklist/_components/AssessmentBadges';
import { FilterToolbar } from '~/components/FilterToolbar';
import { Badge } from '~/components/ui/badge';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { SEARCH_FIELD_CLASS } from '~/components/ui/filter-control';
import { FilterIsoDateRange } from '~/components/ui/filter-iso-date-range';
import { FilterMultiSelect } from '~/components/ui/filter-multi-select';
import { Input } from '~/components/ui/input';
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
    singleDate: null | string;
    windowIds: string[];
}

const GRADES = [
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
] as const;

const GRADE_OPTIONS = GRADES.map((value) => ({ label: value, value }));

interface JournalFiltersProperties {
    onChange: (state: JournalFilterState) => void;
    onClear: () => void;
    plans: { id: string; name: string }[];
    rows: { planSnapshotWindows: { id: string; label: string }[] }[];
    state: JournalFilterState;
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
        state.dateTo !== null ||
        state.singleDate !== null
    );
}

export function JournalFilters({
    onChange,
    onClear,
    plans,
    rows,
    state,
}: JournalFiltersProperties) {
    const { format, t } = useText('tradeChecklist');
    const windowOptions = useMemo(() => {
        const seen = new Map<string, string>();
        for (const r of rows) {
            for (const w of r.planSnapshotWindows) {
                if (!seen.has(w.id)) seen.set(w.id, w.label);
            }
        }
        return [...seen].map(([value, label]) => ({ label, value }));
    }, [rows]);

    const planOptions = plans.map((p) => ({ label: p.name, value: p.id }));

    return (
        <FilterToolbar
            className="app-trade-checklist__journal-filters"
            label={t('journal.filters')}
        >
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
            {planOptions.length > 1 && (
                <FilterMultiSelect
                    label={t('shared.plan')}
                    onChange={(planIds) => onChange({ ...state, planIds })}
                    options={planOptions}
                    placeholder={t('shared.allPlans')}
                    selected={state.planIds}
                />
            )}
            <FilterIsoDateRange
                label={t('journal.date')}
                onChange={(range) =>
                    onChange({
                        ...state,
                        dateFrom: range.from,
                        dateTo: range.to,
                        singleDate: null,
                    })
                }
                placeholder={t('journal.filterByDate')}
                value={{ from: state.dateFrom, to: state.dateTo }}
            />
            {state.singleDate !== null && (
                <Badge>
                    {t('journal.onDate', {
                        date: format.date(state.singleDate),
                    })}
                </Badge>
            )}
            <Input
                aria-label={t('journal.searchNotes')}
                className={SEARCH_FIELD_CLASS}
                onChange={(event) =>
                    onChange({
                        ...state,
                        query: event.target.value || null,
                    })
                }
                placeholder={t('journal.searchNotesPlaceholder')}
                value={state.query ?? ''}
            />
            <ClearFiltersButton
                active={isJournalFiltered(state)}
                onReset={onClear}
            />
        </FilterToolbar>
    );
}
