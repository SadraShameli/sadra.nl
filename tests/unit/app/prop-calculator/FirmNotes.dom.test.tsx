import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FirmNotes } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmNotes';
import { Locale } from '~/lib/i18n/Locale';
import { VestMarkets } from '~/lib/prop-calculator/firms';

import { withMessages } from '../../../stubs/withMessages';

const loaded = vi.hoisted(() => ({ dutchNotes: 0 }));

vi.mock('~/lib/prop-calculator/firms/notes/nl', async (importOriginal) => {
    loaded.dutchNotes += 1;
    return importOriginal();
});

describe('FirmNotes', () => {
    const firm = new VestMarkets();
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function render(node: ReactNode): void {
        act(() => {
            root.render(node);
        });
    }

    function shownNotes(): string[] {
        return [...container.querySelectorAll('p')].map(
            (paragraph) => paragraph.textContent,
        );
    }

    it('shows the English notes at once without loading the Dutch ones', () => {
        render(<FirmNotes firm={firm} />);
        expect(shownNotes()).toEqual(firm.notes);
        expect(loaded.dutchNotes).toBe(0);
    });

    it('shows a skeleton and then the Dutch notes to a Dutch reader', async () => {
        render(withMessages(Locale.Dutch, <FirmNotes firm={firm} />));
        expect(container.querySelector('[data-slot="skeleton"]')).not.toBe(
            null,
        );
        await act(() =>
            vi.waitFor(() => {
                expect(shownNotes()).toHaveLength(firm.notes.length);
            }),
        );
        expect(loaded.dutchNotes).toBe(1);
        expect(shownNotes()[3]).toMatch(/^Payouts: .* bijgeschreven binnen/u);
        expect(container.querySelector('[data-slot="skeleton"]')).toBe(null);
    });
});
