import { type TextContext, type Translator } from '~/lib/i18n/Translator';
import { type ProgramBlock, type ProgramDay } from '~/lib/lifting/types';

import { programDayName } from './BuiltInProgramText';

export interface LiftGroup {
    readonly isSuperset: boolean;
    readonly lifts: readonly PlannedLift[];
}

export interface PlannedLift {
    readonly sets: readonly PlannedSets[];
    readonly slug: string;
}

export interface PlannedSets {
    readonly effort?: number;
    readonly percent?: number;
    readonly text: string;
}

type Text = Translator<'lifting'>;

const REPS_RANGE = /^(?<from>\d+)\s*-\s*(?<to>\d+)$/u;

export function blockSummary(
    { format, t }: TextContext<'lifting'>,
    block: ProgramBlock,
): string {
    return plannedLiftsOf(t, block)
        .flatMap(({ sets }) =>
            sets.flatMap(({ effort, text }) =>
                effort === undefined
                    ? [text]
                    : [
                          text,
                          t('programs.effort', {
                              effort: format.number(effort, 1),
                          }),
                      ],
            ),
        )
        .join(', ');
}

export function dayTitle(
    t: Text,
    { name }: Pick<ProgramDay, 'name'>,
    day: number,
): string {
    const numbered = t('programs.day', { day });
    const shown = programDayName(t, name);
    return shown === '' || shown === numbered
        ? numbered
        : t('programs.namedDay', { day: numbered, name: shown });
}

export function exerciseSlugsOf(block: ProgramBlock): readonly string[] {
    return block.kind === 'superset'
        ? block.group.flatMap((member) => exerciseSlugsOf(member))
        : [block.exerciseSlug];
}

export function liftGroupsOf(
    t: Text,
    blocks: readonly ProgramBlock[],
): readonly LiftGroup[] {
    const groups: LiftGroup[] = [];
    for (const block of blocks) {
        const lifts = plannedLiftsOf(t, block);
        if (block.kind === 'superset') {
            groups.push({ isSuperset: true, lifts });
            continue;
        }
        const last = groups.at(-1);
        if (last === undefined || last.isSuperset) {
            groups.push({ isSuperset: false, lifts });
            continue;
        }
        groups[groups.length - 1] = {
            isSuperset: false,
            lifts: joinedLifts([...last.lifts, ...lifts]),
        };
    }
    return groups;
}

export function oneRepMaxSlugsOf(
    blocks: readonly ProgramBlock[],
): readonly string[] {
    return blocks.flatMap((block) => {
        switch (block.kind) {
            case 'amrap':
            case 'straight': {
                return block.pct1rm === undefined ? [] : [block.exerciseSlug];
            }
            case 'emom': {
                return [];
            }
            case 'pyramid': {
                return block.setSchemes.some(
                    ({ pct1rm }) => pct1rm !== undefined,
                )
                    ? [block.exerciseSlug]
                    : [];
            }
            case 'superset': {
                return oneRepMaxSlugsOf(block.group);
            }
            case 'topset_backoff': {
                return [block.exerciseSlug];
            }
        }
    });
}

function joinedLifts(lifts: readonly PlannedLift[]): readonly PlannedLift[] {
    const joined: PlannedLift[] = [];
    for (const lift of lifts) {
        const last = joined.at(-1);
        if (last?.slug === lift.slug)
            joined[joined.length - 1] = {
                sets: [...last.sets, ...lift.sets],
                slug: lift.slug,
            };
        else joined.push(lift);
    }
    return joined;
}

function plannedLiftsOf(t: Text, block: ProgramBlock): readonly PlannedLift[] {
    return block.kind === 'superset'
        ? block.group.flatMap((member) => plannedLiftsOf(t, member))
        : [{ sets: plannedSetsOf(t, block), slug: block.exerciseSlug }];
}

function plannedSetsOf(
    t: Text,
    block: Exclude<ProgramBlock, { kind: 'superset' }>,
): readonly PlannedSets[] {
    switch (block.kind) {
        case 'amrap': {
            return [
                {
                    percent: block.pct1rm,
                    text:
                        block.targetReps === undefined
                            ? t('programs.sets.amrap')
                            : t('programs.sets.amrapTarget', {
                                  reps: block.targetReps,
                              }),
                },
            ];
        }
        case 'emom': {
            return [
                {
                    text: t('programs.sets.emom', {
                        minutes: block.minutes,
                        reps: block.repsPerMinute,
                    }),
                },
            ];
        }
        case 'pyramid': {
            return block.setSchemes.map(({ pct1rm, reps, rpe }) => ({
                effort: rpe,
                percent: pct1rm,
                text: setsText(t, 1, reps),
            }));
        }
        case 'straight': {
            return [
                {
                    effort: block.rpe,
                    percent: block.pct1rm,
                    text: setsText(t, block.sets, block.reps),
                },
            ];
        }
        case 'topset_backoff': {
            return [
                {
                    percent: block.topPct,
                    text: t('programs.sets.topset', { reps: block.reps }),
                },
                {
                    percent: block.backoffPct,
                    text: setsText(t, block.backoffSets, block.reps),
                },
            ];
        }
    }
}

function setsText(t: Text, sets: number, reps: number | string): string {
    const range = REPS_RANGE.exec(String(reps))?.groups;
    return t('programs.sets.straight', {
        reps:
            range?.from === undefined || range.to === undefined
                ? String(reps)
                : t('programs.sets.range', { from: range.from, to: range.to }),
        sets,
    });
}
