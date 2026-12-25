import { type Translator } from '~/lib/i18n/Translator';
import { type ProgramCategory } from '~/lib/lifting/types';

const FACT_SEPARATOR = ' · ';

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
): string {
    const kinds: readonly ProgramCategory[] =
        category === 'beginner' ? ['strength', 'beginner'] : [category];
    return [
        ...kinds.map((kind) => t(`labels.programCategories.${kind}`)),
        t('programs.shape', { days: daysPerWeek, weeks: lengthWeeks }),
    ].join(FACT_SEPARATOR);
}
