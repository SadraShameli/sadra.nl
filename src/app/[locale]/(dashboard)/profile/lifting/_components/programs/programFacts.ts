import { type Translator } from '~/lib/i18n/Translator';
import { type ProgramCategory } from '~/lib/lifting/types';

export function programFacts(
    t: Translator<'lifting'>,
    {
        category,
        daysPerWeek,
        lengthWeeks,
    }: {
        readonly category: ProgramCategory;
        readonly daysPerWeek: number;
        readonly lengthWeeks: number;
    },
): readonly string[] {
    const kinds: readonly ProgramCategory[] =
        category === 'beginner' ? ['strength', 'beginner'] : [category];
    return [
        ...kinds.map((kind) => t(`labels.programCategories.${kind}`)),
        t('programs.daysPerWeek', { days: daysPerWeek }),
        t('programs.length', { weeks: lengthWeeks }),
    ];
}
