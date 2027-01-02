'use client';

import { FilterIsoDateRange } from '~/components/ui/filter-iso-date-range';
import { FilterMultiSelect } from '~/components/ui/filter-multi-select';
import { useText } from '~/lib/i18n/useText';
import {
    MENTAL_FLAGS,
    type MentalFlag,
    OUTCOME_VALUES,
    SETUP_TYPE_VALUES,
} from '~/lib/trading/types';
import { type WindowGroup, windowGroupNames } from '~/lib/trading/windowGroups';

export interface JournalFilterState {
    dateFrom: null | string;
    dateTo: null | string;
    grades: string[];
    mentalFlags: MentalFlag[];
    outcomes: string[];
    planIds: string[];
    query: null | string;
    setupTypes: string[];
    windowKeys: string[];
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
    label: value,
    value,
}));

interface JournalFiltersProperties {
    onChange: (state: JournalFilterState) => void;
    plans: { id: string; name: string }[];
    state: JournalFilterState;
    windows: readonly WindowGroup[];
}

export function isJournalFiltered(state: JournalFilterState): boolean {
    return (
        state.grades.length > 0 ||
        state.outcomes.length > 0 ||
        state.windowKeys.length > 0 ||
        state.setupTypes.length > 0 ||
        state.mentalFlags.length > 0 ||
        state.planIds.length > 0 ||
        (state.query !== null && state.query.length > 0) ||
        state.dateFrom !== null ||
        state.dateTo !== null
    );
}

export function JournalFilters({
    onChange,
    plans,
    state,
    windows,
}: JournalFiltersProperties) {
    const { t } = useText('tradeChecklist');
    return (
        <>
            <FilterIsoDateRange
                label={t('journal.when')}
                onChange={({ from, to }) =>
                    onChange({ ...state, dateFrom: from, dateTo: to })
                }
                placeholder={t('journal.anyDate')}
                value={{ from: state.dateFrom, to: state.dateTo }}
            />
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
            {windows.length > 0 && (
                <FilterMultiSelect
                    label={t('journal.window')}
                    onChange={(windowKeys) =>
                        onChange({ ...state, windowKeys })
                    }
                    options={[...windowGroupNames(windows, plans)].map(
                        ([value, label]) => ({ label, value }),
                    )}
                    placeholder={t('journal.allWindows')}
                    selected={state.windowKeys}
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
