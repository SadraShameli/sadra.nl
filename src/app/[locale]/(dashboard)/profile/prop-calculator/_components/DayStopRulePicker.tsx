'use client';

import { useId } from 'react';
import { z } from 'zod';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import { type DayStopRule, DayStopRuleKind } from '~/lib/prop-calculator';

import { type NumberRule } from './numberRule';
import { RuleNumberField } from './RuleNumberField';

interface DayStopRulePickerProperties {
    id?: string;
    onChange: (rule: DayStopRule) => void;
    onInvalid?: () => void;
    value: DayStopRule;
}

const LOSSES_RULE: NumberRule = { isWhole: true, max: 20, min: 1 };
const TARGET_RULE: NumberRule = { max: 1_000_000, min: 1 };

export default function DayStopRulePicker({
    id,
    onChange,
    onInvalid,
    value,
}: DayStopRulePickerProperties) {
    const { t } = useText('propTools.dayStop');
    const numberId = useId();
    type Kind = DayStopRule['kind'];
    const handleKind = (kind: Kind) => {
        switch (kind) {
            case DayStopRuleKind.AfterKLosses: {
                onChange({
                    k:
                        value.kind === DayStopRuleKind.AfterKLosses
                            ? Math.max(1, value.k)
                            : 2,
                    kind: DayStopRuleKind.AfterKLosses,
                });
                return;
            }
            case DayStopRuleKind.AfterTarget: {
                onChange({
                    dollars:
                        value.kind === DayStopRuleKind.AfterTarget
                            ? Math.max(1, value.dollars)
                            : 500,
                    kind: DayStopRuleKind.AfterTarget,
                });
                return;
            }
            case DayStopRuleKind.DayGreen: {
                onChange({ kind: DayStopRuleKind.DayGreen });
                return;
            }
            case DayStopRuleKind.FirstWin: {
                onChange({ kind: DayStopRuleKind.FirstWin });
                return;
            }
            case DayStopRuleKind.None: {
                onChange({ kind: DayStopRuleKind.None });
                return;
            }
        }
    };

    return (
        <div className="app-prop-calculator__day-stop-picker flex flex-col gap-4">
            <Select
                onValueChange={(v) =>
                    handleKind(z.enum(DayStopRuleKind).parse(v))
                }
                value={value.kind}
            >
                <SelectTrigger
                    aria-label={id === undefined ? t('label') : undefined}
                    id={id}
                >
                    <SelectValue>{t(`kind.${value.kind}`)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {Object.values(DayStopRuleKind).map((k) => (
                        <SelectItem key={k} value={k}>
                            {t(`kind.${k}`)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {value.kind === DayStopRuleKind.AfterKLosses && (
                <RuleNumberField
                    id={numberId}
                    label={t('losses')}
                    onInvalid={onInvalid}
                    onValid={(k) =>
                        onChange({ k, kind: DayStopRuleKind.AfterKLosses })
                    }
                    rule={LOSSES_RULE}
                    value={value.k}
                />
            )}
            {value.kind === DayStopRuleKind.AfterTarget && (
                <RuleNumberField
                    id={numberId}
                    label={t('targetDollars')}
                    onInvalid={onInvalid}
                    onValid={(target) =>
                        onChange({
                            dollars: target,
                            kind: DayStopRuleKind.AfterTarget,
                        })
                    }
                    rule={TARGET_RULE}
                    value={value.dollars}
                />
            )}
        </div>
    );
}
