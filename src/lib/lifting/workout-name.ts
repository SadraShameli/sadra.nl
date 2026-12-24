import { type TextContext } from '~/lib/i18n/Translator';

export function workoutName(
    { t }: Pick<TextContext<'lifting'>, 't'>,
    workout: { readonly name: null | string },
): string {
    return workout.name ?? t('shared.unnamedWorkout');
}
