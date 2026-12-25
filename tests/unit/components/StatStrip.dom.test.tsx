import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SampledSentence, SampledText } from '~/components/SampledText';
import {
    knownCaption,
    StatStrip,
    type StatStripItem,
    StatTone,
} from '~/components/StatStrip';

const ITEMS: StatStripItem[] = [
    { caption: 'per month', id: 'net', label: 'Expected net', value: '$1,240' },
    {
        id: 'pass',
        info: 'Share of evals passed.',
        label: 'Pass rate',
        value: '38%',
    },
];

describe('the stat strip', () => {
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

    function render(isLoading = false) {
        act(() => {
            root.render(<StatStrip isLoading={isLoading} items={ITEMS} />);
        });
    }

    it('pairs every label with its value and caption in a description list', () => {
        render();
        const terms = [...container.querySelectorAll(':scope dt')].map(
            (term) => term.textContent,
        );
        const details = [...container.querySelectorAll(':scope dd')].map(
            (detail) => detail.textContent,
        );
        expect(terms).toEqual(['Expected net', 'Pass rate']);
        expect(details).toEqual(['$1,240', 'per month', '38%']);
    });

    it('puts methodology behind an info button on the label', () => {
        render();
        expect(
            container.querySelector(
                ':scope button[aria-label="About Pass rate"]',
            ),
        ).not.toBeNull();
    });

    it('holds the place of every value and caption while loading', () => {
        render(true);
        expect(container.textContent).not.toContain('$1,240');
        expect(
            container.querySelectorAll(':scope [data-slot="skeleton"]'),
        ).toHaveLength(3);
    });

    it('holds the place of a caption with the text it will have, so it wraps the same', () => {
        act(() => {
            root.render(
                <StatStrip
                    isLoading
                    items={[
                        {
                            ...knownCaption('at your stop'),
                            id: 'risk',
                            label: 'Risk',
                            value: '$200',
                        },
                        {
                            caption: null,
                            id: 'trials',
                            label: 'Trials',
                            pendingCaption: (
                                <SampledSentence
                                    write={(sampled) =>
                                        `${sampled('1,000')} of 2,000 trials`
                                    }
                                />
                            ),
                            pendingValue: <SampledText>$1 to $2</SampledText>,
                            value: null,
                        },
                    ]}
                />,
            );
        });
        expect(container.textContent).toContain('at your stop');
        expect(container.textContent).toContain('1,000 of 2,000 trials');
        expect(container.textContent).not.toContain('$200');
        expect(
            [
                ...container.querySelectorAll(
                    ':scope [data-slot="skeleton"][aria-hidden="true"]',
                ),
            ].map((placeholder) => placeholder.textContent),
        ).toEqual(['', '$1 to $2', '1,000']);
    });

    it('holds the place of only the figure that is still loading', () => {
        act(() => {
            root.render(
                <StatStrip
                    items={ITEMS.map((item, index) =>
                        index === 0 ? { ...item, isLoading: true } : item,
                    )}
                />,
            );
        });
        expect(container.textContent).not.toContain('$1,240');
        expect(container.textContent).not.toContain('per month');
        expect(container.textContent).toContain('38%');
        expect(
            container.querySelectorAll(':scope [data-slot="skeleton"]'),
        ).toHaveLength(2);
    });

    it('shows a value that is already known while the others load', () => {
        act(() => {
            root.render(
                <StatStrip
                    isLoading
                    items={[
                        {
                            id: 'risk',
                            isKnown: true,
                            label: 'Risk',
                            value: '$200',
                        },
                        { id: 'pass', label: 'Pass rate', value: '0%' },
                    ]}
                />,
            );
        });
        expect(container.textContent).toContain('$200');
        expect(container.textContent).not.toContain('0%');
    });

    it('mutes a secondary figure without colour coding it, and names the strip as a group', () => {
        act(() => {
            root.render(
                <StatStrip
                    items={[
                        {
                            id: 'loss',
                            label: 'Worst day',
                            tone: StatTone.Muted,
                            value: '-$480',
                        },
                    ]}
                    label="Risk figures"
                />,
            );
        });
        expect(container.querySelector(':scope dd')?.className).toContain(
            'text-ink-muted',
        );
        expect(
            container
                .querySelector(':scope [role="group"]')
                ?.getAttribute('aria-label'),
        ).toBe('Risk figures');
    });
});
