import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BankrollField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BankrollField';
import {
    type BankrollFieldId,
    BankrollListId,
    BankrollNumberId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollFields';
import { useBankrollFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollFields';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../../stubs/withMessages';
import { typeInto } from '../../../components/formDialog';

function Harness({ id }: { readonly id: BankrollFieldId }) {
    const fields = useBankrollFields('');
    return (
        <>
            <BankrollField fields={fields} id={id} />
            <output>{JSON.stringify(fields.values)}</output>
        </>
    );
}

describe('BankrollField', () => {
    let root: Root;
    let container: HTMLElement;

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

    function render(id: BankrollFieldId, locale = Locale.English): void {
        act(() => {
            root.render(withMessages(locale, <Harness id={id} />));
        });
    }

    function input(): HTMLInputElement {
        const element = container.querySelector('input');
        if (element === null) throw new Error('no field input');
        return element;
    }

    it('names the unit, marks an optional field and explains it behind an info button', () => {
        render(BankrollNumberId.MonthlyBudget);
        const label = container.querySelector('[data-slot="field-label"]');
        expect(label?.textContent).toBe('Monthly budget ($) (optional)');
        expect(label?.getAttribute('for')).toBe(input().id);
        expect(label?.nextElementSibling?.getAttribute('aria-label')).toBe(
            'About Monthly budget ($)',
        );
        expect(input().placeholder).toBe('E.g. 500');
    });

    it('marks an impossible value with the allowed range and gives no value', () => {
        render(BankrollNumberId.HorizonDays);
        typeInto(input(), '99999');
        expect(input().getAttribute('aria-invalid')).toBe('true');
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'Enter a whole number from 1 to 1,260.',
        );
        expect(input().getAttribute('aria-describedby')).toBe(
            container.querySelector('[role="alert"]')?.id,
        );
        expect(container.textContent).toContain('"horizonDays":null');
    });

    it('reads a Dutch amount and a Dutch list', () => {
        render(BankrollNumberId.Bankroll, Locale.Dutch);
        typeInto(input(), '8.183,50');
        expect(container.textContent).toContain('"bankroll":8183.5');
        render(BankrollListId.TradesPerDay, Locale.Dutch);
        typeInto(input(), '3,4');
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'Vul hele getallen van 1 tot en met 50 in, met puntkomma’s ertussen.',
        );
        typeInto(input(), '3; 4');
        expect(container.querySelector('[role="alert"]')).toBeNull();
        expect(container.textContent).toContain('"tradesPerDay":[3,4]');
    });

    it('reads an amount typed with a thousands sign', () => {
        render(BankrollNumberId.Bankroll);
        typeInto(input(), '12,500');
        expect(container.textContent).toContain('"bankroll":12500');
    });

    it.each([
        [Locale.English, '8,000', '80005', 80_005],
        [Locale.English, '8,000', '56000', 56_000],
        [Locale.Dutch, '8.000', '80005', 80_005],
        [Locale.Dutch, '8.000', '56000,5', 56_000.5],
    ])(
        'groups the shown amount, but not while it is edited in %s: %s to %s',
        (locale, shown, typed, value) => {
            render(BankrollNumberId.Bankroll, locale);
            typeInto(input(), '8000');
            act(() => input().focus());
            act(() => input().blur());
            expect(input().value).toBe(shown);
            act(() => input().focus());
            expect(input().value).toBe('8000');
            typeInto(input(), typed);
            expect(input().value).toBe(typed);
            expect(container.textContent).toContain(`"bankroll":${value}`);
        },
    );
});
