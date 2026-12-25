import { type Translator } from '~/lib/i18n/Translator';

enum BuiltInDay {
    Legs = 'legs',
    LowerA = 'lowerA',
    LowerB = 'lowerB',
    UpperA = 'upperA',
    UpperB = 'upperB',
    WorkoutA = 'workoutA',
    WorkoutARepeat = 'workoutARepeat',
    WorkoutB = 'workoutB',
}

enum BuiltInProgram {
    FiveThreeOne = 'fiveThreeOne',
    Gzclp = 'gzclp',
    PushPullLegs = 'pushPullLegs',
    StartingStrength = 'startingStrength',
    StrongLifts = 'strongLifts',
    UpperLower = 'upperLower',
}

interface DescribedProgram {
    readonly description: null | string;
    readonly slug: string;
}

const PROGRAM_BY_SLUG: ReadonlyMap<string, BuiltInProgram> = new Map([
    ['531-bbb', BuiltInProgram.FiveThreeOne],
    ['gzclp', BuiltInProgram.Gzclp],
    ['ppl-6day', BuiltInProgram.PushPullLegs],
    ['starting-strength', BuiltInProgram.StartingStrength],
    ['stronglifts-5x5', BuiltInProgram.StrongLifts],
    ['upper-lower-4day', BuiltInProgram.UpperLower],
]);

const PROGRAM_BY_STORED_NAME: ReadonlyMap<string, BuiltInProgram> = new Map([
    ['5/3/1 BBB', BuiltInProgram.FiveThreeOne],
    ['GZCLP', BuiltInProgram.Gzclp],
    ['Push Pull Legs (6-day)', BuiltInProgram.PushPullLegs],
    ['Starting Strength', BuiltInProgram.StartingStrength],
    ['StrongLifts 5x5', BuiltInProgram.StrongLifts],
    ['Upper / Lower (4-day)', BuiltInProgram.UpperLower],
]);

const DAY_BY_STORED_NAME: ReadonlyMap<string, BuiltInDay> = new Map([
    ['Legs', BuiltInDay.Legs],
    ['Lower A', BuiltInDay.LowerA],
    ['Lower B', BuiltInDay.LowerB],
    ['Upper A', BuiltInDay.UpperA],
    ['Upper B', BuiltInDay.UpperB],
    ['Workout A', BuiltInDay.WorkoutA],
    ['Workout A (repeat)', BuiltInDay.WorkoutARepeat],
    ['Workout B', BuiltInDay.WorkoutB],
]);

const WORKOUT_CODE = /^[A-Z]\d?$/u;

const STORED_WEEK_NAME = /^(?:Cycle (?<cycle>\d+) · )?Week (?<week>\d+)$/u;

export function programDayName(t: Translator<'lifting'>, name: string): string {
    const day = DAY_BY_STORED_NAME.get(name);
    if (day !== undefined) return t(`programs.builtIn.day.${day}`);
    return WORKOUT_CODE.test(name)
        ? t('programs.builtIn.workoutCode', { code: name })
        : name;
}

export function programDescription(
    t: Translator<'lifting'>,
    { description, slug }: DescribedProgram,
): null | string {
    const program = PROGRAM_BY_SLUG.get(slug);
    return program === undefined
        ? description
        : t(`programs.builtIn.description.${program}`);
}

export function programName(t: Translator<'common'>, name: string): string {
    const program = PROGRAM_BY_STORED_NAME.get(name);
    return program === undefined ? name : t(`builtInProgram.${program}`);
}

export function programWeekName(
    t: Translator<'lifting'>,
    name: string | undefined,
    week: number,
): string {
    if (name === undefined) return t('programs.week', { week });
    const parts = STORED_WEEK_NAME.exec(name)?.groups;
    if (parts?.week === undefined) return name;
    const weekName = t('programs.week', { week: Number(parts.week) });
    return parts.cycle === undefined
        ? weekName
        : t('programs.builtIn.cycleWeek', {
              cycle: Number(parts.cycle),
              week: weekName,
          });
}
