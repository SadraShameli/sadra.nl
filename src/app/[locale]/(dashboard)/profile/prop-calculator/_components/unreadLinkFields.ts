import { parseFirmId, type TradingFirm } from '~/lib/prop-calculator';
import {
    type CalculatorScalarFields,
    calculatorScalarFieldsSchema,
    CalculatorUrlParameter,
} from '~/lib/schemas/url';

import { type ToolsText } from './ToolsText';

export type UnreadLinkField = keyof CalculatorScalarFields | LinkOwnField;

type LinkOwnField = CalculatorUrlParameter.Firm | CalculatorUrlParameter.Plan;

const SCALAR_FIELDS = calculatorScalarFieldsSchema.keyof().options;

const LABEL_KEY = {
    act: 'discount.activation',
    attempts: 'inputs.maxAttempts',
    [CalculatorUrlParameter.Firm]: 'firmPlan.firm',
    [CalculatorUrlParameter.Plan]: 'firmPlan.plan',
    comm: 'inputs.commission',
    copy: 'inputs.copyAccounts',
    eval: 'discount.eval',
    fundedDays: 'fieldLabel.fundedHorizonDays',
    idle: 'inputs.idleDay',
    lth: 'inputs.liveTransferHazard',
    maxDays: 'inputs.maxEvalDays',
    msub: 'discount.monthlySubscription',
    rd: 'inputs.riskPerTrade',
    rebuyLag: 'fieldLabel.rebuyLagDays',
    rp: 'inputs.riskPerTrade',
    rr: 'inputs.rewardToRisk',
    rstd: 'discount.reset',
    seed: 'inputs.seed',
    tpd: 'inputs.tradesPerDay',
    trials: 'inputs.trials',
    wr: 'inputs.winrate',
} as const satisfies Record<UnreadLinkField, string>;

const UNIT_SUFFIX = / \([$%]\)$/u;

export function unreadLinkFields(
    parameters: URLSearchParams,
    firms: readonly TradingFirm[],
): readonly UnreadLinkField[] {
    const firmText = parameters.get(CalculatorUrlParameter.Firm);
    if (firmText === null) {
        return SCALAR_FIELDS.filter((field) => parameters.has(field));
    }
    const firmId = parseFirmId(firmText);
    const firm = firms.find(({ id }) => id === firmId);
    const planText = parameters.get(CalculatorUrlParameter.Plan);
    const read = calculatorScalarFieldsSchema.parse(
        Object.fromEntries(parameters),
    );
    const own: LinkOwnField[] = [];
    if (firm === undefined) own.push(CalculatorUrlParameter.Firm);
    else if (planText !== null && firm.findPlanBySerial(planText) === null)
        own.push(CalculatorUrlParameter.Plan);
    return [
        ...own,
        ...SCALAR_FIELDS.filter((field) => {
            const text = parameters.get(field);
            if (text === null) return false;
            const value = Number(text);
            return (
                text.trim() === '' ||
                (read[field] !== value && read[field] !== Math.floor(value))
            );
        }),
    ];
}

export function unreadLinkText(
    { format, t }: ToolsText,
    fields: readonly UnreadLinkField[],
): string {
    const labels = new Set(
        fields.map((field) => t(LABEL_KEY[field]).replace(UNIT_SUFFIX, '')),
    );
    return t('linkNotice.unread', {
        fields: format.conjunctionList([...labels]),
    });
}
