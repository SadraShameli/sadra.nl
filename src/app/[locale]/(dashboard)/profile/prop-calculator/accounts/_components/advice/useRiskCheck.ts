'use client';

import { useMemo, useState } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type SizingAdvisor } from '~/lib/prop-calculator/advisor';

import {
    EMPTY_RISK_CHECK_INPUTS,
    type RiskCheckDecision,
    RiskCheckInputKind,
    type RiskCheckInputs,
    type RiskChecks,
    riskChecksOf,
} from './riskCheckModel';

const NO_RISK_CHECKS: RiskChecks = {
    flagExcess: 0,
    lostToday: null,
    parsedRisk: { kind: RiskCheckInputKind.Empty },
    proposed: null,
    recorded: null,
    stopReason: null,
};

export function useRiskCheck({
    advisor,
    decisions,
    today,
}: {
    readonly advisor: null | SizingAdvisor;
    readonly decisions: readonly RiskCheckDecision[];
    readonly today: string;
}): RiskChecks & {
    readonly inputs: RiskCheckInputs;
    readonly setInputs: (inputs: RiskCheckInputs) => void;
} {
    const text = useText('propAccountDetail');
    const engineText = useText('propEngine');
    const [inputs, setInputs] = useState<RiskCheckInputs>(
        EMPTY_RISK_CHECK_INPUTS,
    );
    const checks = useMemo(
        () =>
            advisor === null
                ? NO_RISK_CHECKS
                : riskChecksOf(text, engineText, {
                      advisor,
                      decisions,
                      inputs,
                      today,
                  }),
        [advisor, decisions, engineText, inputs, text, today],
    );
    return { ...checks, inputs, setInputs };
}
