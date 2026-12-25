import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import PercentileBar from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PercentileBar';

function leftOf(container: HTMLElement, selector: string): string {
    const element = container.querySelector<HTMLElement>(`:scope ${selector}`);
    if (element === null) throw new Error(`missing ${selector}`);
    return element.style.left;
}

it('puts every label at the mark it names and names the dashed line', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    const root = createRoot(container);
    act(() => {
        root.render(
            <PercentileBar
                description=""
                formatValue={String}
                label="Balance at the end"
                percentiles={{
                    p5: 48_000,
                    p25: 49_300,
                    p50: 50_800,
                    p75: 51_500,
                    p95: 52_300,
                }}
                referenceLine={{ label: 'Starting balance', value: 50_000 }}
            />,
        );
    });
    for (const name of ['p5', 'p50', 'p95']) {
        expect(leftOf(container, `[data-percentile-label="${name}"]`)).toBe(
            leftOf(container, `[data-percentile="${name}"]`),
        );
    }
    expect(leftOf(container, '[data-percentile="p50"]')).toBe(
        `${(2800 / 4300) * 100}%`,
    );
    expect(container.textContent).toContain('Starting balance: 50000');
    act(() => root.unmount());
    vi.unstubAllGlobals();
});
