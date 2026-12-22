import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { HeroFigures } from '~/app/(app)/_components/home/hero/HeroFigures';
import { DEFAULT_HERO_SHOWCASE, HeroShowcase } from '~/lib/site/HeroShowcase';

const SHOWCASE = HeroShowcase.fromInput(DEFAULT_HERO_SHOWCASE).toView();

describe('HeroFigures', () => {
    let container: HTMLElement;
    let root: Root;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => root.render(<HeroFigures showcase={SHOWCASE} />));
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
    });

    it('hides the money figures until the visitor asks for them', () => {
        const toggle = container.querySelector<HTMLButtonElement>(
            ':scope button[aria-label="Show or hide numbers"]',
        );
        const values = [...container.querySelectorAll(':scope dd > span')];

        expect(values).toHaveLength(4);
        expect(toggle?.getAttribute('aria-pressed')).toBe('false');
        expect(
            values.every(
                (value) => value.getAttribute('aria-hidden') === 'true',
            ),
        ).toBe(true);

        act(() => toggle?.click());

        expect(toggle?.getAttribute('aria-pressed')).toBe('true');
        expect(
            values.some(
                (value) => value.getAttribute('aria-hidden') === 'true',
            ),
        ).toBe(false);
    });
});
