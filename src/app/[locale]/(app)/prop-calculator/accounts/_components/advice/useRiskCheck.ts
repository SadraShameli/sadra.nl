'use client';

import { useMemo, useState } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type SizingAdvisor } from '~/lib/prop-calculator/advisor';

import {
    EMPTY_RISK_CHECK_INPUTS,
    type RiskCheckDecision,
    type RiskCheckInputs,
    type RiskChecks,
    riskChecksOf,
} from './riskCheckModel';

export function useRiskCheck({
    advisor,
    decisions,
    today,
}: {
    readonly advisor: SizingAdvisor;
    readonly decisions: readonly RiskCheckDecision[];
    readonly today: string;
}): RiskChecks & {
    readonly inputs: RiskCheckInputs;
    readonly setInputs: (inputs: RiskCheckInputs) => void;
} {
    const engineText = useText('propEngine');
    const [inputs, setInputs] = useState<RiskCheckInputs>(
        EMPTY_RISK_CHECK_INPUTS,
    );
    const checks = useMemo(
        () => riskChecksOf(engineText, { advisor, decisions, inputs, today }),
        [advisor, decisions, inputs, today],
    );
    return { ...checks, inputs, setInputs };
}
