'use client';

import { FieldDescription } from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { type Dollars } from '~/lib/prop-calculator';

import { BankrollField } from './BankrollField';
import { parseBankrollDollarsField } from './bankrollUrlState';

interface StrategyBRiskFieldProperties {
    readonly conflictId: string;
    readonly id: string;
    readonly onChange: (risk: Dollars | null) => void;
    readonly risk: Dollars | null;
}

export function StrategyBRiskField({
    conflictId,
    id,
    onChange,
    risk,
}: StrategyBRiskFieldProperties) {
    const { t } = useText('propToolPages.bankroll');
    return (
        <BankrollField
            describedBy={risk === null ? undefined : conflictId}
            id={id}
            info={t('strategy.riskInfo')}
            label={t('strategy.risk')}
            onChange={(raw) => onChange(parseBankrollDollarsField(raw))}
            placeholder={t('strategy.riskPlaceholder')}
        >
            {risk === null ? null : (
                <FieldDescription className="text-xs" id={conflictId}>
                    <WarningNote>
                        {t('strategy.conflict', {
                            warning: t('levers.label.conflictsWithEvalSizing'),
                        })}
                    </WarningNote>
                </FieldDescription>
            )}
        </BankrollField>
    );
}
