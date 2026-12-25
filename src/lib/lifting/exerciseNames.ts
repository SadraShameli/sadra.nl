export type ExerciseNames = Readonly<Record<string, string>>;

interface NamedExercise {
    readonly isCustom: boolean;
    readonly name: string;
    readonly slug: string;
}

export function exerciseNameOf(names: ExerciseNames, slug: string): string {
    return (
        names[slug] ??
        slug
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
    );
}

export function exerciseNamesOf(
    exercises: readonly NamedExercise[],
): ExerciseNames {
    const customFirst = exercises.toSorted(
        (first, second) => Number(second.isCustom) - Number(first.isCustom),
    );
    return Object.fromEntries(
        customFirst.map(({ name, slug }) => [slug, name]),
    );
}
