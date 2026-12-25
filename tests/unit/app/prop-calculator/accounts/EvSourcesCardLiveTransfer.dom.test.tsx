import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EvSourcesCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/EvSourcesCard';
import { type EvSourcesCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { infoContent, withInfoTexts } from '../infoPopover';

function modelOf(liveTransferNotes: readonly string[]): EvSourcesCardModel {
    return {
        accounts: [],
        disclosures: [],
        heldLabel: 'what you lose if the account is lost',
        liveTransferNotes,
        plans: [],
    };
}

describe('EvSourcesCard live-transfer hazard lines (PT-73d)', () => {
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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('prints each hazard note of the values it shows', () => {
        act(() => {
            root.render(
                <EvSourcesCard
                    model={modelOf([
                        'Plan A, value of a new funded account. Chance to go live after a payout: 30.0% (your own guess).',
                        'Funded, value now. Chance to go live after a payout: 30.0% (your own guess).',
                    ])}
                />,
            );
        });

        const notes = [
            ...infoContent(
                container,
                'What your accounts are worth',
            ).querySelectorAll(
                ':scope ul[aria-label="How this is calculated"] li',
            ),
        ].map((item) => item.textContent);
        expect(notes).toHaveLength(2);
        expect(notes[0]).toContain('Plan A, value of a new funded account.');
        expect(notes[1]).toContain('Funded, value now.');
    });

    it('prints no live-transfer line when no value priced a hazard', () => {
        act(() => {
            root.render(<EvSourcesCard model={modelOf([])} />);
        });

        const info = infoContent(container, 'What your accounts are worth');
        expect(withInfoTexts(container)).not.toContain('Live transfer');
        expect(
            info.querySelector('ul[aria-label="How this is calculated"]'),
        ).toBeNull();
    });
});
