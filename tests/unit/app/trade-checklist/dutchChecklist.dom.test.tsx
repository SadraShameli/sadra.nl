import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { AnalysisReport } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AnalysisReport';
import { WizardStepper } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/WizardStepper';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { outcomeTally } from '~/lib/trading/analytics';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { withMessages } from '../../../stubs/withMessages';
import { assessment } from './assessmentFixture';

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('~/lib/trading/actions', () => ({
    recordAssessmentOutcome: vi.fn(),
    saveAssessment: vi.fn(),
}));

function textOf(markup: string): string {
    const container = document.createElement('div');
    container.innerHTML = markup;
    return container.textContent;
}

describe('the trade checklist in Dutch', () => {
    it('writes the report, the stored reasons and the figures in Dutch', () => {
        const row = assessment();
        const text = textOf(
            renderToStaticMarkup(
                withMessages(
                    Locale.Dutch,
                    <NavigationBlockerProvider>
                        <AnalysisReport
                            answers={row.answers}
                            comparable={outcomeTally([])}
                            history={[]}
                            onChangeAnswers={vi.fn()}
                            onRestart={vi.fn()}
                            onSaved={vi.fn()}
                            plan={{
                                config: row.planSnapshot,
                                id: 'plan',
                                name: 'Plan',
                            }}
                            result={row.result}
                            savedId={null}
                        />
                    </NavigationBlockerProvider>,
                ),
            ),
        );
        expect(text).toContain('Normaal risico: $\u{A0}100');
        expect(text).toContain('Binnen je handelstijden, nog trades over');
        expect(text).toContain(
            'De instap ligt in een prijsgat (fair value gap).',
        );
        expect(text).toContain('Geen koersdoel gekozen.');
        expect(text).toContain('3,0R netto');
        expect(text).not.toContain(
            'The entry is in a price gap (fair value gap).',
        );
        expect(text).not.toContain('assessment-text:');
    });

    it('opens the wizard on the Dutch mental-state step', () => {
        const text = textOf(
            renderToStaticMarkup(
                withMessages(
                    Locale.Dutch,
                    <NavigationBlockerProvider>
                        <WizardStepper
                            onSubmit={vi.fn()}
                            plan={{
                                config: DEFAULT_PLAN,
                                createdAt: new Date('2026-10-01T00:00:00Z'),
                                id: 'plan',
                                isActive: true,
                                name: 'Plan',
                                sortOrder: 0,
                                updatedAt: new Date('2026-10-01T00:00:00Z'),
                                userId: 'user',
                            }}
                        />
                    </NavigationBlockerProvider>,
                ),
            ),
        );
        expect(text).toContain('Stap 1 van 9');
        expect(text).toContain('Hoe zit je erbij?');
        expect(text).toContain('Leidt iets me af?');
        expect(text).toContain('Volgende');
    });
});
