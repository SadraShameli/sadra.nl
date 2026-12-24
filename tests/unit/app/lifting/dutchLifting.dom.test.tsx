import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { SetRow } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/SetRow';
import { ProgramDayCard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramDayCard';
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
                    <ProgramDayCard
                        day={{
                            blocks: [
                                {
                                    exerciseSlug: 'bench-press',
                                    kind: 'straight',
                                    pct1rm: 72.5,
                                    reps: 5,
                                    sets: 3,
                                },
                            ],
                            name: 'Press',
                        }}
                        dayNumber={2}
                    />,
                ),
            ),
        );
        expect(text).toContain('Press');
        expect(text).toContain('Dag 2');
        expect(text).toContain('Op 72,5% van 1RM');
    });

    it('labels a logged set in Dutch with a decimal comma', () => {
        const markup = renderToStaticMarkup(
            withMessages(
                Locale.Dutch,
                <SetRow
                    onComplete={vi.fn()}
                    onDelete={vi.fn()}
                    set={{
                        completedAt: null,
                        distanceM: null,
                        durationS: null,
                        id: 'set',
                        order: 1,
                        reps: 5,
                        rir: null,
                        rpe: null,
                        tempo: null,
                        type: 'working',
                        weightKg: 82.5,
                    }}
                    unitDistance="m"
                    unitWeight="kg"
                />,
            ),
        );
        expect(textOf(markup)).toContain('Gewicht82,5kg');
        expect(textOf(markup)).toContain('Afstand (m)');
        expect(markup).toContain('aria-label="Set afronden"');
        expect(markup).toContain('aria-label="Gewicht verhogen"');
    });
});
