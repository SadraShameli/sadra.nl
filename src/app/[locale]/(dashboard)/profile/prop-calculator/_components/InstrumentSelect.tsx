'use client';

import { z } from 'zod';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import {
    ALL_INSTRUMENTS,
    INSTRUMENTS,
    InstrumentSymbol,
} from '~/lib/prop-calculator';

import { instrumentPointValueLabel } from './instrumentLabels';

const NO_INSTRUMENT = 'none';
const instrumentSymbolSchema = z.enum(InstrumentSymbol);

export function InstrumentSelect({
    id,
    instrument,
    noneLabel,
    onInstrumentChange,
}: {
    readonly id: string;
    readonly instrument: InstrumentSymbol | null;
    readonly noneLabel: string;
    readonly onInstrumentChange: (instrument: InstrumentSymbol | null) => void;
}) {
    const toolsText = useText('propTools');
    return (
        <Select
            onValueChange={(value) => {
                if (value === NO_INSTRUMENT) {
                    onInstrumentChange(null);
                    return;
                }
                const parsed = instrumentSymbolSchema.safeParse(value);
                if (parsed.success) onInstrumentChange(parsed.data);
            }}
            value={instrument ?? NO_INSTRUMENT}
        >
            <SelectTrigger id={id}>
                <SelectValue>
                    {instrument === null
                        ? noneLabel
                        : instrumentPointValueLabel(
                              toolsText,
                              INSTRUMENTS[instrument],
                          )}
                </SelectValue>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={NO_INSTRUMENT}>{noneLabel}</SelectItem>
                {ALL_INSTRUMENTS.map((spec) => (
                    <SelectItem key={spec.symbol} value={spec.symbol}>
                        {instrumentPointValueLabel(toolsText, spec)}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
