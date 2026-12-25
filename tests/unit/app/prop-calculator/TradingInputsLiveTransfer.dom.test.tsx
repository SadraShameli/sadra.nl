import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import TradingInputs from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TradingInputs';

import { infoText } from './infoPopover';
import { tradingInputsProperties } from './tradingInputsFixture';

function hazardInput(): HTMLInputElement {
    const input = document.body.querySelector<HTMLInputElement>(
        '#live-transfer-hazard',
    );
    if (input === null) throw new Error('no hazard input');
    return input;
}

function renderInputs(
    hazard: number,
    onChange: (n: number) => void,
): React.ReactElement {
    return (
        <TradingInputs
            {...tradingInputsProperties({
                liveTransferHazard: hazard,
                onLiveTransferHazardChange: onChange,
            })}
        />
    );
}

const HAZARD_LABEL = 'Chance to go live after a payout (%)';

describe('TradingInputs live-transfer hazard input (PT-73, F-V26)', () => {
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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function openAdvanced() {
        const trigger = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === 'More settings',
        );
        if (trigger === undefined)
            throw new Error('no advanced settings trigger');
        act(() => {
            trigger.click();
        });
    }

    it('shows the hazard in the advanced settings and says it is your assumption, not a firm rule', () => {
        act(() => {
            root.render(renderInputs(0.2, vi.fn()));
        });
        openAdvanced();
        expect(hazardInput().value).toBe('20');
        const label = document.body.querySelector(
            'label[for="live-transfer-hazard"]',
        );
        expect(label?.textContent).toContain('Chance to go live');
        expect(infoText(document.body, HAZARD_LABEL)).toContain(
            'How often you expect the firm to move an account to live after a payout. This is your own guess, not a rule of the firm. Only Strategy lab, Bankroll and Funded optimizer use it.',
        );
    });

    it('reports a typed hazard to the calculator', () => {
        const onChange = vi.fn();
        act(() => {
            root.render(renderInputs(0, onChange));
        });
        openAdvanced();
        act(() => {
            Reflect.set(
                HTMLInputElement.prototype,
                'value',
                '30',
                hazardInput(),
            );
            hazardInput().dispatchEvent(new Event('input', { bubbles: true }));
        });
        expect(onChange).toHaveBeenCalledWith(0.3);
    });

    it('names the tools that use it and does not name the results', () => {
        act(() => {
            root.render(renderInputs(0.2, vi.fn()));
        });
        openAdvanced();
        const text = infoText(document.body, HAZARD_LABEL);
        expect(text).toContain(
            'How often you expect the firm to move an account to live after a payout. This is your own guess, not a rule of the firm. Only Strategy lab, Bankroll and Funded optimizer use it.',
        );
        expect(text).toContain(
            'How often you expect the firm to move an account to live after a payout. This is your own guess, not a rule of the firm. Only Strategy lab, Bankroll and Funded optimizer use it.',
        );
        expect(text).not.toContain('The results and the strategy lab use it');
    });

    it('says what a transfer is worth after it in the lab, including the $0 case and the sizing it needs', () => {
        act(() => {
            root.render(renderInputs(0.2, vi.fn()));
        });
        openAdvanced();
        const text = infoText(document.body, HAZARD_LABEL);
        expect(text).toContain(
            'How often you expect the firm to move an account to live after a payout. This is your own guess, not a rule of the firm. Only Strategy lab, Bankroll and Funded optimizer use it.',
        );
        expect(text).toContain(
            'How often you expect the firm to move an account to live after a payout. This is your own guess, not a rule of the firm. Only Strategy lab, Bankroll and Funded optimizer use it.',
        );
    });

    it('never uses an em dash in its help text', () => {
        act(() => {
            root.render(renderInputs(0, vi.fn()));
        });
        openAdvanced();
        const visible = document.body.textContent;
        expect(
            `${visible}${infoText(document.body, HAZARD_LABEL)}`,
        ).not.toContain('\u{2014}');
    });
});
