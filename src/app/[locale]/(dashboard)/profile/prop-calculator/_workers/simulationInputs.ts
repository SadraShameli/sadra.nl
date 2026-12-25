import { planReferenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollModel';
import { errorText } from '~/lib/i18n/ErrorText';
import {
    type DayPolicy,
    findFirm,
    type Plan,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import { serializePlanRules } from '~/lib/prop-calculator/describe';

import type { BankrollPlanReference } from './toolsWorkerMessages';

export function packInputs<
    T extends {
        evalDayPolicy?: DayPolicy;
        fundedDayPolicy?: DayPolicy;
        plan: Plan;
    },
>({ plan, ...inputs }: T) {
    if (
        inputs.evalDayPolicy?.computeRisk ||
        inputs.fundedDayPolicy?.computeRisk
    ) {
        throw new Error(
            'A function-based risk policy cannot be sent to a simulation worker.',
        );
    }
    return {
        dollarCapScope: plan.lifetimeConclusion.dollarCapScope,
        inputs,
        reference: planReferenceOf(plan),
        rules: serializePlanRules(plan),
    };
}

export function resolvePlanReference(
    reference: BankrollPlanReference,
): null | Plan {
    const firm = findFirm(reference.firmId);
    const rawPlan = firm?.findPlanBySerial(reference.planSerial) ?? null;
    return rawPlan === null ? null : withPlanOptIns(rawPlan, reference.optIns);
}

export function unpackInputs<T>({
    dollarCapScope,
    inputs,
    reference,
    rules,
}: {
    dollarCapScope: Plan['lifetimeConclusion']['dollarCapScope'];
    inputs: T;
    reference: BankrollPlanReference;
    rules: string;
}) {
    const original = resolvePlanReference(reference);
    if (!original)
        throw new Error(errorText('propTools.simulation.planUnavailable'));
    if (
        dollarCapScope !== null &&
        original.lifetimeConclusion.dollarCapScope === null
    ) {
        throw new Error(errorText('propTools.simulation.noLifetimeCap'));
    }
    const plan =
        original.lifetimeConclusion.dollarCapScope === dollarCapScope
            ? original
            : original.withOverrides({
                  lifetimeDollarCapScope: dollarCapScope ?? undefined,
              });
    if (serializePlanRules(plan) !== rules) {
        throw new Error(errorText('propTools.simulation.planRulesChanged'));
    }
    return { ...inputs, plan };
}
