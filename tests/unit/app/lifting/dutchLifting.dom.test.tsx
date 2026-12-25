import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { SetRow } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/SetRow';
import { ProgramSchedule } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramSchedule';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../stubs/withMessages';

function textOf(markup: string): string {
    const container = document.createElement('div');
    container.innerHTML = markup;
    return container.textContent;
}

describe('lifting in Dutch', () => {
    it('writes a program day in Dutch and keeps its stored name', () => {
        const text = textOf(
            renderToStaticMarkup(
                withMessages(
                    Locale.Dutch,
                    <ProgramSchedule
                        context={{
                            names: { 'bench-press': 'Bench Press' },
                            oneRepMaxes: {},
                            unitWeight: 'kg',
                        }}
                        position={null}
                        schedule={{
                            weeks: [
                                {
                                    days: [
                                        {
                                            blocks: [
                                                {
                                                    exerciseSlug: 'bench-press',
                                                    kind: 'straight',
                                                    pct1rm: 72.5,
                                                    reps: '8-12',
                                                    sets: 3,
                                                },
                                            ],
                                            name: 'Press',
                                        },
                                    ],
                                },
                            ],
                        }}
                    />,
                ),
            ),
        );
        expect(text).toContain('Dag 1: Press');
        expect(text).toContain('Bench Press');
        expect(text).toContain('3 × 8 tot 12');
        expect(text).toContain('72,5% van 1RM');
    });

    it('labels a logged set in Dutch with a decimal comma', () => {
        const markup = renderToStaticMarkup(
            withMessages(
                Locale.Dutch,
                <SetRow
                    exerciseName="Deadlift"
                    isBusy={false}
                    isCardio={false}
                    onDelete={vi.fn()}
                    onSave={vi.fn()}
                    onUnsavedChange={vi.fn()}
                    set={{
                        completedAt: null,
                        distanceM: 500,
                        durationS: null,
                        id: 'set',
                        isPr: false,
                        notes: null,
                        order: 1,
                        reps: 5,
                        rir: null,
                        rpe: null,
                        tempo: null,
                        type: 'warmup',
                        weightKg: 82.5,
                        workoutExerciseId: 'exercise',
                    }}
                    unitDistance="m"
                    unitWeight="kg"
                />,
            ),
        );
        expect(textOf(markup)).toContain('Warming-up');
        expect(textOf(markup)).toContain('Gewicht (kg)');
        expect(textOf(markup)).toContain('Afstand (m)');
        expect(markup).toContain('value="82,5"');
        expect(markup).toContain('aria-label="Set afronden"');
        expect(markup).toContain('aria-label="Gewicht (kg) verhogen"');
    });
});
