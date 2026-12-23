'use client';

import { type ReactNode } from 'react';

import { POSITION_SIZE_INSTRUMENTS } from '~/app/[locale]/(app)/prop-calculator/_components/positionSize/positionSizeModel';
import { parsePositionSizeInstrument } from '~/app/[locale]/(app)/prop-calculator/_components/positionSize/positionSizeUrlState';
import { Field, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import { InstrumentSymbol } from '~/lib/prop-calculator';

export const DEFAULT_ENTRY_INSTRUMENT = InstrumentSymbol.NQ;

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
    const { t } = useText('propAccountDetail');
    const toolsText = useText('propTools');
    return (
        <div className="flex flex-wrap items-end gap-3">
            <Field className="w-auto">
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
                            <SelectItem key={spec.symbol} value={spec.symbol}>
                                {spec.symbol}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>
            <Field className="w-auto">
                <FieldLabel htmlFor={stopId}>
                    {toolsText.t('fieldLabel.stopPoints')}
                </FieldLabel>
                <Input
                    className="w-32"
                    id={stopId}
                    inputMode="decimal"
                    onChange={(event) => {
                        onStopInputChange(event.target.value);
                    }}
                    value={stopInput}
                />
            </Field>
            {children}
        </div>
    );
}
