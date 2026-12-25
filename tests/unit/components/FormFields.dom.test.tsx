import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useForm, useFormState } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { FormNumberField, FormTextField } from '~/components/FormFields';
import { FieldRow } from '~/components/ui/field';
import { Locale } from '~/lib/i18n/Locale';
import { schemaResolver } from '~/lib/schemaResolver';
import { formPositiveNumberSchema } from '~/lib/schemas/formNumber';
import { formNameSchema } from '~/lib/schemas/formText';

import { withMessages } from '../../stubs/withMessages';
import { typeInto } from './formDialog';

const schema = z.object({
    name: formNameSchema(5),
    size: formPositiveNumberSchema(100),
});

function SizeForm() {
    const form = useForm({
        defaultValues: { name: '', size: NaN },
        resolver: schemaResolver(schema),
    });
    const { isDirty } = useFormState({ control: form.control });
    return (
        <form
            data-dirty={isDirty}
            noValidate
            onSubmit={(event) => {
                void form.handleSubmit(vi.fn())(event);
            }}
        >
            <FieldRow>
                <FormTextField
                    control={form.control}
                    label="Name"
                    name="name"
                />
                <FormNumberField
                    control={form.control}
                    description="In kilos"
                    isOptional
                    label="Size"
                    name="size"
                    placeholder="80"
                />
            </FieldRow>
        </form>
    );
}

describe('the shared form fields', () => {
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

    function render(locale: Locale) {
        act(() => {
            root.render(withMessages(locale, <SizeForm />));
        });
    }

    function sizeInput(): HTMLInputElement {
        const input = container.querySelector<HTMLInputElement>(
            'input[type="number"]',
        );
        if (input === null) throw new Error('no size field');
        return input;
    }

    it('starts empty with an example, stays empty after wiping and is not changed by that', () => {
        render(Locale.English);
        expect(sizeInput().value).toBe('');
        expect(sizeInput().placeholder).toBe('80');
        expect(container.querySelector('form')?.dataset.dirty).toBe('false');
        typeInto(sizeInput(), '7');
        expect(container.querySelector('form')?.dataset.dirty).toBe('true');
        typeInto(sizeInput(), '');
        expect(sizeInput().value).toBe('');
        expect(container.querySelector('form')?.dataset.dirty).toBe('false');
    });

    it.each([
        [
            Locale.English,
            'Size (optional)',
            ['Enter a name.', 'Enter a number.'],
        ],
        [
            Locale.Dutch,
            'Size (optioneel)',
            ['Vul een naam in.', 'Vul een getal in.'],
        ],
    ])(
        'marks optional fields and every wrong field at once in %s',
        async (locale, label, messages) => {
            render(locale);
            const labels = [...container.querySelectorAll('label')];
            expect(labels.map(({ textContent }) => textContent)).toEqual([
                'Name',
                label,
            ]);
            await act(async () => {
                container.querySelector('form')?.requestSubmit();
                await new Promise((resolve) => setTimeout(resolve, 0));
            });
            expect(
                [...container.querySelectorAll('[role="alert"]')].map(
                    ({ textContent }) => textContent,
                ),
            ).toEqual(messages);
            expect(
                container.querySelectorAll('input[aria-invalid="true"]').length,
            ).toBe(2);
        },
    );
});
