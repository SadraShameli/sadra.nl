import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    InvalidInputsProvider,
    useHasInvalidInput,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/invalidInputs';
import { RuleNumberField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RuleNumberField';

function Results() {
    return <output>{useHasInvalidInput() ? 'outdated' : 'current'}</output>;
}

describe('RuleNumberField tells the results when its text does not count', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    function render(value: null | number, missingText?: string) {
        act(() =>
            root.render(
                <InvalidInputsProvider>
                    <RuleNumberField
                        id="attempts"
                        label="Attempts"
                        missingText={missingText}
                        onValid={vi.fn()}
                        rule={{ isWhole: true, max: 20, min: 1 }}
                        value={value}
                    />
                    <Results />
                </InvalidInputsProvider>,
            ),
        );
    }

    function type(text: string) {
        const input = container.querySelector('input');
        if (input === null) throw new Error('no input');
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', text, input);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    const status = () => container.querySelector('output')?.textContent;

    it('calls the results outdated while a wrong value stands, and current after it', () => {
        render(1);
        expect(status()).toBe('current');
        type('99');
        expect(status()).toBe('outdated');
        type('1');
        expect(status()).toBe('current');
    });

    it('asks for a value that is still missing without calling the results outdated', () => {
        render(null, 'Enter a stop.');
        expect(container.textContent).toContain('Enter a stop.');
        expect(status()).toBe('current');
    });
});
