'use client';

import { Field, FieldDescription, FieldLabel } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import {
    parseFirmId,
    type Plan,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { cn } from '~/lib/utilities';

import { readablePlanName } from './readablePlanName';
import { type ToolsText } from './ToolsText';

interface FirmPlanPickerProperties {
    firm: TradingFirm;
    firms: readonly TradingFirm[];
    isStacked?: boolean;
    onFirmChange: (firm: TradingFirm) => void;
    onPlanChange: (plan: Plan) => void;
    plan: Plan;
}

export default function FirmPlanPicker({
    firm,
    firms,
    isStacked = false,
    onFirmChange,
    onPlanChange,
    plan,
}: FirmPlanPickerProperties) {
    const toolsText = useText('propTools');
    const pagesText = useText('propToolPages');
    const { t } = toolsText;
    return (
        <div
            className={cn(
                'app-prop-calculator__firm-plan-picker',
                'grid gap-4',
                !isStacked && 'md:grid-cols-2',
            )}
        >
            <Field>
                <FieldLabel htmlFor="firm-select">
                    {t('firmPlan.firm')}
                </FieldLabel>
                <Select
                    onValueChange={(v) => {
                        const firmId = parseFirmId(v);
                        const next = firms.find((f) => f.id === firmId);
                        if (next) onFirmChange(next);
                    }}
                    value={firm.id}
                >
                    <SelectTrigger id="firm-select">
                        <SelectValue>{firm.displayName}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {firms.map((f) => (
                            <SelectItem key={f.id} value={f.id}>
                                {f.displayName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>

            <Field>
                <FieldLabel htmlFor="plan-select">
                    {t('firmPlan.plan')}
                </FieldLabel>
                <Select
                    onValueChange={(v) => {
                        const next = firm.findPlanBySerial(v);
                        if (next) onPlanChange(next);
                    }}
                    value={serializePlanId(plan.id)}
                >
                    <SelectTrigger
                        aria-describedby="plan-select-terms"
                        id="plan-select"
                    >
                        <SelectValue>
                            {readablePlanName(pagesText, plan)}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {firm.plans.map((p) => (
                            <SelectItem
                                key={serializePlanId(p.id)}
                                value={serializePlanId(p.id)}
                            >
                                <span className="flex flex-col">
                                    <span>
                                        {readablePlanName(pagesText, p)}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {planTermsText(toolsText, p)}
                                    </span>
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldDescription id="plan-select-terms">
                    {planTermsText(toolsText, plan)}
                </FieldDescription>
            </Field>
        </div>
    );
}

function planTermsText({ format, t }: ToolsText, plan: Plan): string {
    const drawdown = format.currency(plan.drawdown.amount);
    if (plan.isInstantFunded) {
        return t('firmPlan.termsNoEval', { drawdown });
    }
    return t('firmPlan.terms', {
        drawdown,
        target: format.currency(plan.profitTarget),
    });
}
