'use client';

import { Fragment, type ReactNode } from 'react';

import { SampledText } from '~/components/SampledText';
import InfoPopover from '~/components/ui/info-popover';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    exerciseNameOf,
    type ExerciseNames,
} from '~/lib/lifting/exerciseNames';
import { WeightUnit } from '~/lib/lifting/format';
import {
    liftGroupsOf,
    type PlannedLift,
    type PlannedSets,
} from '~/lib/lifting/programs/programLifts';
import {
    type OneRepMaxMap,
    type ProgramBlock,
    type UnitWeight,
} from '~/lib/lifting/types';

const DETAIL_SEPARATOR = ', ';

export const WEIGHT_STEP: Readonly<Record<UnitWeight, number>> = {
    kg: 2.5,
    lb: 5,
};

export interface LiftListContext {
    readonly names: ExerciseNames;
    readonly oneRepMaxes: OneRepMaxMap;
    readonly unitWeight: UnitWeight;
}

export function LiftList({
    blocks,
    context,
    isSampled = false,
}: {
    readonly blocks: readonly ProgramBlock[];
    readonly context: LiftListContext;
    readonly isSampled?: boolean;
}) {
    const text = useText('lifting');
    const { t } = text;
    const Value = isSampled ? SampledText : Fragment;
    return (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {liftGroupsOf(t, blocks).map((group, index) =>
                group.isSuperset ? (
                    <li
                        className="flex flex-col gap-3 border-l-2 border-line-strong pl-3"
                        key={index}
                    >
                        <p className="m-0 flex items-center gap-1.5 text-xs text-ink-muted">
                            {t('programs.superset')}
                            <InfoPopover title={t('programs.superset')}>
                                {t('programs.supersetInfo')}
                            </InfoPopover>
                        </p>
                        {group.lifts.map((lift) => (
                            <Lift
                                context={context}
                                key={lift.slug}
                                lift={lift}
                                text={text}
                                value={Value}
                            />
                        ))}
                    </li>
                ) : (
                    group.lifts.map((lift, position) => (
                        <li key={`${String(index)}-${String(position)}`}>
                            <Lift
                                context={context}
                                lift={lift}
                                text={text}
                                value={Value}
                            />
                        </li>
                    ))
                ),
            )}
        </ul>
    );
}

function Lift({
    context,
    lift: { sets, slug },
    text,
    value: Value,
}: {
    readonly context: LiftListContext;
    readonly lift: PlannedLift;
    readonly text: TextContext<'lifting'>;
    readonly value: (properties: { readonly children: ReactNode }) => ReactNode;
}) {
    return (
        <div className="flex flex-col gap-0.5">
            <p className="m-0 text-sm font-medium text-ink">
                <Value>{exerciseNameOf(context.names, slug)}</Value>
            </p>
            {sets.map((planned, index) => {
                const detail = setsDetail(text, planned, slug, context);
                return (
                    <p
                        className="m-0 flex justify-between gap-4 text-sm text-ink-muted tabular-nums"
                        key={index}
                    >
                        <span>
                            <Value>{planned.text}</Value>
                        </span>
                        {detail !== '' && (
                            <span className="shrink-0 text-right">
                                <Value>{detail}</Value>
                            </span>
                        )}
                    </p>
                );
            })}
        </div>
    );
}

function percentText(
    { format, t }: TextContext<'lifting'>,
    percent: number,
    oneRepMax: number | undefined,
    unit: UnitWeight,
): string {
    const share = format.exactPercent(percent / 100);
    if (oneRepMax === undefined)
        return t('programs.percent', { percent: share });
    const step = WEIGHT_STEP[unit];
    const steps = Math.round(
        WeightUnit.toDisplay((oneRepMax * percent) / 100, unit) / step,
    );
    const weight = format.number(steps * step, 1);
    return t('programs.percentWeight', {
        percent: share,
        weight: format.withUnit(weight, unit),
    });
}

function setsDetail(
    text: TextContext<'lifting'>,
    { effort, percent }: PlannedSets,
    slug: string,
    { oneRepMaxes, unitWeight }: LiftListContext,
): string {
    return [
        ...(percent === undefined
            ? []
            : [percentText(text, percent, oneRepMaxes[slug], unitWeight)]),
        ...(effort === undefined
            ? []
            : [
                  text.t('programs.effort', {
                      effort: text.format.number(effort, 1),
                  }),
              ]),
    ].join(DETAIL_SEPARATOR);
}
