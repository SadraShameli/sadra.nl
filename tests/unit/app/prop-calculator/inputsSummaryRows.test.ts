import { describe, expect, it } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    DayStopRuleStyle,
    describeDayStopRule,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/describeDayStopRule';
import {
    describeNonDefaultRungSizing,
    InputsSummaryField,
    inputsSummaryRows,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/inputsSummaryRows';
import { RUNG_SIZING_OPTIONS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/rungSizingLabels';
import {
    type CalculatorState,
    SizingMode,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import {
    formatCurrency,
    formatDays,
    formatPercent,
    formatRatio,
} from '~/lib/format';
import { propToolsMessages } from '~/lib/i18n/messages/en/propTools';
import { describePlanOptIn, PlanOptIn } from '~/lib/prop-accounts';
import {
    type DayStopRule,
    DayStopRuleKind,
    DEFAULT_RUNG_SIZING,
    RungSizing,
} from '~/lib/prop-calculator';

import { ACCOUNTS_TEXT } from '../../../stubs/accountsText';
import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';
import { TOOLS_TEXT } from '../../../stubs/toolsText';

function valueOf(state: CalculatorState, field: InputsSummaryField): string {
    const row = inputsSummaryRows(
        TOOLS_TEXT,
        ACCOUNTS_TEXT,
        TOOL_PAGES_TEXT,
        state,
    ).find((r) => r.field === field);
    if (!row) throw new Error(`missing row ${field}`);
    return row.value;
}

describe('inputsSummaryRows', () => {
    it('lists firm, plan, winrate, RR, trades per day, risk and horizon in order', () => {
        const rows = inputsSummaryRows(
            TOOLS_TEXT,
            ACCOUNTS_TEXT,
            TOOL_PAGES_TEXT,
            defaultCalculatorState(),
        );
        expect(rows.map((row) => row.field)).toEqual([
            InputsSummaryField.Firm,
            InputsSummaryField.Plan,
            InputsSummaryField.Winrate,
            InputsSummaryField.RewardToRisk,
            InputsSummaryField.TradesPerDay,
            InputsSummaryField.Risk,
            InputsSummaryField.FundedHorizon,
        ]);
        for (const row of rows) {
            expect(row.label.trim().length).toBeGreaterThan(0);
            expect(row.value.trim().length).toBeGreaterThan(0);
        }
    });

    it('adds a rebuy lag row after the funded horizon only when the lag is not the default', () => {
        expect(
            inputsSummaryRows(
                TOOLS_TEXT,
                ACCOUNTS_TEXT,
                TOOL_PAGES_TEXT,
                defaultCalculatorState(),
            ).some((row) => row.field === InputsSummaryField.RebuyLag),
        ).toBe(false);
        const fields = inputsSummaryRows(
            TOOLS_TEXT,
            ACCOUNTS_TEXT,
            TOOL_PAGES_TEXT,
            {
                ...defaultCalculatorState(),
                rebuyLagDays: 2.5,
            },
        ).map((row) => row.field);
        expect(fields.indexOf(InputsSummaryField.RebuyLag)).toBe(
            fields.indexOf(InputsSummaryField.FundedHorizon) + 1,
        );
    });

    it('formats the rebuy lag with the same day formatter as the funded horizon', () => {
        const state = { ...defaultCalculatorState(), rebuyLagDays: 2.5 };
        const row = inputsSummaryRows(
            TOOLS_TEXT,
            ACCOUNTS_TEXT,
            TOOL_PAGES_TEXT,
            state,
        ).find((candidate) => candidate.field === InputsSummaryField.RebuyLag);
        expect(row?.label).toBe('Days until rebuy');
        expect(row?.value).toBe(formatDays(2.5));
    });

    it('shows the firm display name and the plan label', () => {
        const state = defaultCalculatorState();
        expect(valueOf(state, InputsSummaryField.Firm)).toBe(
            state.firm.displayName,
        );
        expect(valueOf(state, InputsSummaryField.Plan)).toBe(state.plan.label);
    });

    it('formats winrate, RR, trades per day and horizon with the shared formatters', () => {
        const state: CalculatorState = {
            ...defaultCalculatorState(),
            fundedHorizonDays: 123,
            rrRatio: 2.75,
            tradesPerDay: 3,
            winrate: 0.437,
        };
        expect(valueOf(state, InputsSummaryField.Winrate)).toBe('43.7%');
        expect(valueOf(state, InputsSummaryField.RewardToRisk)).toBe(
            formatRatio(2.75),
        );
        expect(valueOf(state, InputsSummaryField.TradesPerDay)).toBe('3');
        expect(valueOf(state, InputsSummaryField.FundedHorizon)).toBe('123');
    });

    it('shows dollar risk in dollar mode', () => {
        const state: CalculatorState = {
            ...defaultCalculatorState(),
            riskDollars: 317,
            riskPercent: 1.5,
            sizingMode: SizingMode.Dollar,
        };
        const value = valueOf(state, InputsSummaryField.Risk);
        expect(value).toContain(formatCurrency(317));
        expect(value).not.toContain('%');
    });

    it('shows percent risk and its dollar amount in percent mode', () => {
        const state: CalculatorState = {
            ...defaultCalculatorState(),
            riskDollars: 317,
            riskPercent: 1.5,
            sizingMode: SizingMode.Percent,
        };
        const value = valueOf(state, InputsSummaryField.Risk);
        expect(value).toContain(formatPercent(0.015, 2));
        expect(value).toContain(
            formatCurrency((state.plan.accountSize * 1.5) / 100),
        );
        expect(value).not.toContain(formatCurrency(317));
    });

    it('says none when no opt-in is taken', () => {
        const state: CalculatorState = {
            ...defaultCalculatorState(),
            takesFundedReset: false,
            takesOneTimeEarlyWithdrawal: false,
        };
        expect(
            inputsSummaryRows(
                TOOLS_TEXT,
                ACCOUNTS_TEXT,
                TOOL_PAGES_TEXT,
                state,
            ).map((row) => row.field),
        ).not.toContain(InputsSummaryField.OptIns);
    });

    it('lists each taken opt-in by its shared label', () => {
        const state: CalculatorState = {
            ...defaultCalculatorState(),
            takesFundedReset: true,
            takesOneTimeEarlyWithdrawal: true,
        };
        const value = valueOf(state, InputsSummaryField.OptIns);
        expect(value).toContain(
            describePlanOptIn(ACCOUNTS_TEXT, PlanOptIn.FundedReset),
        );
        expect(value).toContain(
            describePlanOptIn(ACCOUNTS_TEXT, PlanOptIn.OneTimeEarlyWithdrawal),
        );

        const onlyReset = valueOf(
            { ...state, takesOneTimeEarlyWithdrawal: false },
            InputsSummaryField.OptIns,
        );
        expect(onlyReset).toContain(
            describePlanOptIn(ACCOUNTS_TEXT, PlanOptIn.FundedReset),
        );
        expect(onlyReset).not.toContain(
            describePlanOptIn(ACCOUNTS_TEXT, PlanOptIn.OneTimeEarlyWithdrawal),
        );
    });
});

describe('describeDayStopRule', () => {
    it.each<[DayStopRule, string, string]>([
        [
            { k: 2, kind: DayStopRuleKind.AfterKLosses },
            'After 2 losses',
            'stops after 2 losses',
        ],
        [
            { k: 1, kind: DayStopRuleKind.AfterKLosses },
            'After 1 loss',
            'stops after 1 loss',
        ],
        [
            { dollars: 750, kind: DayStopRuleKind.AfterTarget },
            'At $750 profit',
            `stops at ${formatCurrency(750)} of profit`,
        ],
        [
            { kind: DayStopRuleKind.DayGreen },
            'When the day is in profit',
            'stops once the day is in profit',
        ],
        [
            { kind: DayStopRuleKind.FirstWin },
            'After the first win',
            'stops after the first win',
        ],
        [{ kind: DayStopRuleKind.None }, 'No day stop', 'no day stop'],
    ])('describes %o compactly and in prose', (rule, compact, prose) => {
        expect(
            describeDayStopRule(TOOLS_TEXT, rule, DayStopRuleStyle.Compact),
        ).toBe(compact);
        expect(
            describeDayStopRule(TOOLS_TEXT, rule, DayStopRuleStyle.Prose),
        ).toBe(prose);
    });

    it('labels every stop rule kind for the picker, in the enum order', () => {
        expect(Object.keys(propToolsMessages.dayStop.kind)).toEqual(
            Object.values(DayStopRuleKind),
        );
        expect(propToolsMessages.dayStop.kind).toEqual({
            [DayStopRuleKind.AfterKLosses]: 'After a number of losses',
            [DayStopRuleKind.AfterTarget]: 'At a profit in $',
            [DayStopRuleKind.DayGreen]: 'When the day is in profit',
            [DayStopRuleKind.FirstWin]: 'After the first win',
            [DayStopRuleKind.None]: 'No day stop',
        });
    });
});

describe('the rung sizing labels', () => {
    it('offers every rung sizing, in the enum order, each with a label and an outcome', () => {
        expect(RUNG_SIZING_OPTIONS).toEqual(Object.values(RungSizing));
        expect(propToolsMessages.rungSizing.label).toEqual({
            [RungSizing.CapToCushion]: 'Make it smaller',
            [RungSizing.SkipIfUnaffordable]: 'Skip the trade',
        });
        for (const option of RUNG_SIZING_OPTIONS) {
            expect(
                TOOLS_TEXT.t(`rungSizing.outcome.${option}`).trim().length,
            ).toBeGreaterThan(0);
        }
    });

    it('says a skipped rung ends the day, as the simulator and the ladder search do', () => {
        const outcome = TOOLS_TEXT.t(
            `rungSizing.outcome.${RungSizing.SkipIfUnaffordable}`,
        );
        expect(outcome).toContain(
            'a risk that is larger than what you may still lose is skipped, and the day ends.',
        );
        expect(outcome).toContain('the day ends');
    });

    it('says a capped rung is cut to the room left and still placed', () => {
        const outcome = TOOLS_TEXT.t(
            `rungSizing.outcome.${RungSizing.CapToCushion}`,
        );
        expect(outcome).toContain(
            'a risk that is larger than what you may still lose',
        );
        expect(outcome).toContain(
            'a risk that is larger than what you may still lose',
        );
        expect(outcome).not.toContain('day ends');
    });

    it('names both limits that bound the room a rung can use', () => {
        for (const option of RUNG_SIZING_OPTIONS) {
            expect(TOOLS_TEXT.t(`rungSizing.outcome.${option}`)).toContain(
                'a risk that is larger than what you may still lose',
            );
            expect(TOOLS_TEXT.t(`rungSizing.outcome.${option}`)).toContain(
                'a risk that is larger than what you may still lose',
            );
        }
    });

    it('has no em dash', () => {
        for (const option of RUNG_SIZING_OPTIONS) {
            expect(TOOLS_TEXT.t(`rungSizing.label.${option}`)).not.toContain(
                '\u{2014}',
            );
            expect(TOOLS_TEXT.t(`rungSizing.outcome.${option}`)).not.toContain(
                '\u{2014}',
            );
        }
    });
});

describe('describeNonDefaultRungSizing', () => {
    it('is null for the default rung sizing', () => {
        expect(
            describeNonDefaultRungSizing(TOOLS_TEXT, DEFAULT_RUNG_SIZING),
        ).toBeNull();
    });

    it.each(
        Object.values(RungSizing).filter(
            (rungSizing) => rungSizing !== DEFAULT_RUNG_SIZING,
        ),
    )('names %s by its shared label, for eval and funded', (rungSizing) => {
        expect(describeNonDefaultRungSizing(TOOLS_TEXT, rungSizing)).toBe(
            `${TOOLS_TEXT.t(`rungSizing.label.${rungSizing}`)}, eval and funded`,
        );
    });

    it('is the value of the unaffordable rung summary row', () => {
        const state: CalculatorState = {
            ...defaultCalculatorState(),
            rungSizing: RungSizing.SkipIfUnaffordable,
        };
        expect(valueOf(state, InputsSummaryField.RungSizing)).toBe(
            describeNonDefaultRungSizing(
                TOOLS_TEXT,
                RungSizing.SkipIfUnaffordable,
            ),
        );
    });
});
