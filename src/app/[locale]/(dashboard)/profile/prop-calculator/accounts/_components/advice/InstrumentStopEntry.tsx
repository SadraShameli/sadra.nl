'use client';

import { type ReactNode } from 'react';

import { POSITION_SIZE_INSTRUMENTS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeModel';
import {
    parsePositionSizeInstrument,
    parsePositionSizeStop,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import { InstrumentSymbol } from '~/lib/prop-calculator';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';

export const DEFAULT_ENTRY_INSTRUMENT = InstrumentSymbol.NQ;

const STOP_BOUNDS = CALCULATOR_SCALAR_BOUNDS.sp;

export function InstrumentStopEntry({
    children,
    instrument,
    instrumentId,
    onInstrumentChange,
    onStopInputChange,
    stopId,
    stopInput,
}: {
    readonly children?: ReactNode;
    readonly instrument: InstrumentSymbol;
    readonly instrumentId: string;
    readonly onInstrumentChange: (instrument: InstrumentSymbol) => void;
    readonly onStopInputChange: (text: string) => void;
    readonly stopId: string;
    readonly stopInput: string;
}) {
    const { format, t } = useText('propAccountDetail');
    const toolsText = useText('propTools');
    const stopErrorId = `${stopId}-error`;
    const isStopInvalid =
        stopInput.trim() !== '' && parsePositionSizeStop(stopInput) === null;
    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-end gap-3">
                <Field className="w-24 shrink-0">
                    <FieldLabel htmlFor={instrumentId}>
                        {t('advicePanel.instrument')}
                    </FieldLabel>
                    <Select
                        onValueChange={(value) => {
                            const next = parsePositionSizeInstrument(value);
                            if (next !== null) onInstrumentChange(next);
                        }}
                        value={instrument}
                    >
                        <SelectTrigger id={instrumentId}>
                            <SelectValue>{instrument}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {POSITION_SIZE_INSTRUMENTS.map((spec) => (
                                <SelectItem
                                    key={spec.symbol}
                                    value={spec.symbol}
                                >
                                    {spec.symbol}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Field
                    className="min-w-32 flex-1 md:w-56 md:flex-none"
                    data-invalid={isStopInvalid}
                >
                    <FieldLabel htmlFor={stopId}>
                        {toolsText.t('fieldLabel.stopPoints')}
                    </FieldLabel>
                    <TypedNumberInput
                        aria-describedby={
                            isStopInvalid ? stopErrorId : undefined
                        }
                        aria-invalid={isStopInvalid || undefined}
                        id={stopId}
                        inputMode="decimal"
                        onChange={onStopInputChange}
                        value={stopInput}
                    />
                </Field>
                {children}
            </div>
            {isStopInvalid && (
                <FieldError id={stopErrorId}>
                    {t('advicePanel.stopInvalid', {
                        max: format.count(STOP_BOUNDS.max),
                        min: format.exact(STOP_BOUNDS.min),
                    })}
                </FieldError>
            )}
        </div>
    );
}
