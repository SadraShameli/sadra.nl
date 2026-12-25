import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import TradingInputs from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TradingInputs';
import { InstrumentSymbol } from '~/lib/prop-calculator';

import { typeInto } from '../../components/formDialog';
import { infoText } from './infoPopover';
import { tradingInputsProperties } from './tradingInputsFixture';

const PAIRED_FIELD_IDS = [
    ['trades-per-day', 'commission'],
    ['max-attempts', 'copy-accounts'],
    ['trials', 'seed'],
    ['position-sizing-instrument', 'position-sizing-stop'],
] as const;

describe('TradingInputs', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <TradingInputs
                    {...tradingInputsProperties({
                        instrument: InstrumentSymbol.MNQ,
                        stopPoints: 10,
                    })}
                />,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function gridOf(id: string): Element {
        const grid = container
            .querySelector(`#${CSS.escape(id)}`)
            ?.closest('.grid');
        if (grid === null || grid === undefined) {
            throw new Error(`no grid around ${id}`);
        }
        return grid;
    }

    function openMoreSettings() {
        const trigger = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === 'More settings',
        );
        act(() => {
            trigger?.click();
        });
    }

    function render(
        overrides: Parameters<typeof tradingInputsProperties>[0],
    ): void {
        act(() => {
            root.render(
                <TradingInputs {...tradingInputsProperties(overrides)} />,
            );
        });
    }

    function preset(name: string): HTMLButtonElement | undefined {
        return [
            ...container.querySelectorAll<HTMLButtonElement>(
                ':scope [aria-label="Common risks"] button',
            ),
        ].find((button) => button.textContent === name);
    }

    it('folds the other settings inside the page, open with one click', () => {
        expect(container.querySelector('#trials')).toBeNull();
        openMoreSettings();
        expect(container.querySelector('#trials')).not.toBeNull();
        expect(container.querySelector('#rung-sizing')).not.toBeNull();
    });

    it('marks the matching percentage in dollars too, and keeps dollars when one is picked', () => {
        const onRiskDollarsChange = vi.fn();
        const onSizingModeChange = vi.fn();
        render({ onRiskDollarsChange, onSizingModeChange, riskDollars: 250 });
        expect(preset('0.5%')?.getAttribute('aria-checked')).toBe('true');
        act(() => {
            preset('1%')?.click();
        });
        expect(onRiskDollarsChange).toHaveBeenCalledWith(500);
        expect(onSizingModeChange).not.toHaveBeenCalled();
    });

    it('refuses a cushion above what the calculator keeps, instead of cutting it', () => {
        const onRetainedCushionChange = vi.fn();
        render({ onRetainedCushionChange });
        openMoreSettings();
        const cushion =
            container.querySelector<HTMLInputElement>('#retained-cushion');
        if (cushion === null) throw new Error('no cushion field');
        typeInto(cushion, '120000');
        expect(cushion.getAttribute('aria-invalid')).toBe('true');
        expect(onRetainedCushionChange).not.toHaveBeenCalled();
        typeInto(cushion, '100000');
        expect(onRetainedCushionChange).toHaveBeenCalledExactlyOnceWith(
            100_000,
        );
    });

    it('always shows the stop, switched off until there is an instrument', () => {
        render({ instrument: null, stopPoints: null });
        const stop = container.querySelector<HTMLInputElement>(
            '#position-sizing-stop',
        );
        expect(stop?.disabled).toBe(true);
    });

    it('shows 0 as the example of an empty commission', () => {
        render({ commissionPerRoundTrip: 0 });
        const commission =
            container.querySelector<HTMLInputElement>('#commission');
        expect(commission?.value).toBe('');
        expect(commission?.placeholder).toBe('0');
    });

    it('keeps each pair of short numbers on one row, on the phone too', () => {
        openMoreSettings();
        for (const [first, second] of PAIRED_FIELD_IDS) {
            const grid = gridOf(first);
            expect(gridOf(second)).toBe(grid);
            expect(grid.classList.contains('grid-cols-2')).toBe(true);
            expect(grid.classList.contains('md:grid-cols-2')).toBe(true);
        }
    });

    it('keeps the commission label short and puts the round trip detail behind its info button', () => {
        expect(
            container.querySelector('label[for="commission"]')?.textContent,
        ).toBe('Commission ($)');
        expect(infoText(container, 'Commission ($)')).toContain(
            'What one trade costs in commission, in and out together.',
        );
    });
});
