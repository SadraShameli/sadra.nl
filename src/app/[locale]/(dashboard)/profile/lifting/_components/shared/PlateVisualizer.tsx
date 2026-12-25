'use client';

import { type CSSProperties, useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import { PlateCalculator } from '~/lib/lifting/math/plate-calculator';
import { type UnitWeight } from '~/lib/lifting/types';

const HEAVIEST_DRAWN_KG = 25;

export function PlateVisualizer({
    availableKg,
    barKg,
    targetKg,
    unitWeight,
}: {
    readonly availableKg: readonly number[];
    readonly barKg: number;
    readonly targetKg: number;
    readonly unitWeight: UnitWeight;
}) {
    const { format, t } = useText('lifting');
    const { perSide, remainderKg, totalLoadedKg } = useMemo(
        () => new PlateCalculator(barKg, availableKg).load(targetKg),
        [barKg, availableKg, targetKg],
    );
    const plates = perSide.map((plate) =>
        format.number(WeightUnit.toDisplay(plate, unitWeight)),
    );
    const total = WeightUnit.format(format, totalLoadedKg, unitWeight);
    return (
        <figure
            className="m-0 flex flex-col items-center gap-3 rounded-lg bg-surface-sunken p-4"
            data-slot="plates"
        >
            <div aria-hidden className="flex w-full max-w-100 items-center">
                <Plates plates={perSide.toReversed()} />
                <span className="h-2 flex-1 bg-muted-foreground/50" />
                <Plates plates={perSide} />
            </div>
            <figcaption className="text-center text-sm text-muted-foreground tabular-nums">
                {perSide.length === 0
                    ? t('log.barOnly', { total })
                    : t('log.platesPerSide', {
                          plates: plates.join(' + '),
                          total,
                      })}
                {remainderKg > 0 &&
                    ` ${t('log.platesShort', {
                        weight: WeightUnit.format(
                            format,
                            remainderKg,
                            unitWeight,
                        ),
                    })}`}
            </figcaption>
        </figure>
    );
}

function Plates({ plates }: { readonly plates: readonly number[] }) {
    return (
        <span className="flex items-center gap-0.5">
            {plates.map((plate, index) => (
                <span
                    className="rounded-xs border border-line-strong bg-surface-high"
                    key={`${plate}-${index}`}
                    style={plateSize(plate)}
                />
            ))}
        </span>
    );
}

function plateSize(plateKg: number): CSSProperties {
    const scale = Math.min(plateKg, HEAVIEST_DRAWN_KG);
    return { height: 24 + scale * 2, width: 6 + scale * 0.4 };
}
