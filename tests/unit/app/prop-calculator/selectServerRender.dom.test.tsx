import { type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { PositionSizeView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/position-size/PositionSizeView';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import DayStopRulePicker from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DayStopRulePicker';
import FirmPlanPicker from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanPicker';
import { ObjectiveSelect } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ObjectiveChip';
import { defaultPositionSize } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { formatRiskDisplay } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/riskDisplay';
import { ScreenHourInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ScreenHourFilters';
import { ALL_FIRMS, DayStopRuleKind } from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { RankingSurface } from '~/lib/prop-calculator/advisor/actions';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';
import { TOOLS_TEXT } from '../../../stubs/toolsText';

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorInputs: () => ({ debouncedQuery: '' }),
    }),
);

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: false }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                rulebook: {
                    get: { query: () => ({ data: undefined }) },
                },
            },
        },
    });
});

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({
        ToolPageHeading: () => null,
    }),
);

function onlyTriggerText(element: ReactElement): string {
    const [text = ''] = serverTriggerTexts(element).values();
    return text;
}

function serverTriggerTexts(element: ReactElement): Map<string, string> {
    const template = document.createElement('template');
    template.innerHTML = renderToString(element);
    return new Map(
        [
            ...template.content.querySelectorAll<HTMLButtonElement>(
                'button[role="combobox"]',
            ),
        ].map((trigger) => [trigger.id, trigger.textContent.trim()]),
    );
}

describe('selects render their chosen option on the server, so they never hydrate as empty pills', () => {
    it('names the ranking objective', () => {
        expect(
            onlyTriggerText(
                <ObjectiveSelect
                    note={{ isWarning: false, text: '' }}
                    objective={SizingObjective.CycleCash}
                    onChange={vi.fn()}
                    surface={RankingSurface.Compare}
                />,
            ),
        ).toBe(
            ENGINE_TEXT.t(
                `advisor.objective.label.${SizingObjective.CycleCash}`,
            ),
        );
    });

    it('names the firm and the plan', () => {
        const { firm, plan } = defaultCalculatorState();
        const texts = serverTriggerTexts(
            <FirmPlanPicker
                firm={firm}
                firms={ALL_FIRMS}
                onFirmChange={vi.fn()}
                onPlanChange={vi.fn()}
                plan={plan}
            />,
        );
        expect(texts.get('firm-select')).toBe(firm.displayName);
        expect(texts.get('plan-select')).toBe(plan.label);
    });

    it('names the day stop rule', () => {
        expect(
            onlyTriggerText(
                <DayStopRulePicker
                    id="day-stop"
                    onChange={vi.fn()}
                    value={{ kind: DayStopRuleKind.DayGreen }}
                />,
            ),
        ).toBe(TOOLS_TEXT.t(`dayStop.kind.${DayStopRuleKind.DayGreen}`));
    });

    it('keeps the choice of comparison rows folded until it is asked for', () => {
        expect(
            serverTriggerTexts(
                <ScreenHourInputs
                    accountsPerSessionInput="2"
                    hoursPerDayInput="3"
                    onAccountsPerSessionChange={vi.fn()}
                    onHoursPerDayChange={vi.fn()}
                    onTopLimitChange={vi.fn()}
                    topLimitInput="5"
                />,
            ).size,
        ).toBe(0);
    });

    it('names the instrument, phase and risk unit of the position size tool', () => {
        const defaults = defaultPositionSize();
        const texts = serverTriggerTexts(<PositionSizeView />);
        expect(texts.get('position-size-instrument')).toMatch(
            new RegExp(`^${defaults.instrument} `),
        );
        expect(texts.get('position-size-phase')).toBe(
            TOOL_PAGES_TEXT.t(`positionSize.phase.${defaults.phase}`),
        );
        expect(texts.get('position-size-unit')).toBe(
            formatRiskDisplay(TOOLS_TEXT, ENGINE_TEXT, defaults.unit, {
                accountDollars: 0,
                evAtStake: 0,
                feeEquivalent: 0,
            }).label,
        );
    });
});
