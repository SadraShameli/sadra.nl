import { act } from 'react';
import { useForm, useFormState } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTypedFieldChecks } from '~/components/useTypedFieldChecks';

import {
    inputNamed,
    render,
    settle,
    typeInto,
    unmountAll,
} from '../app/auth/authScreen';

const MISSING = 'Enter your name.';

async function leaveField(): Promise<void> {
    await act(async () => {
        inputNamed('name').dispatchEvent(
            new FocusEvent('focusout', { bubbles: true }),
        );
        await settle();
    });
}

function NameForm() {
    const form = useForm({ defaultValues: { name: '' } });
    const { errors } = useFormState({ control: form.control });
    return (
        <form {...useTypedFieldChecks(form)}>
            <input
                {...form.register('name', {
                    validate: (name) => name.length > 2 || MISSING,
                })}
            />
            <p>{errors.name?.message}</p>
        </form>
    );
}

function shownError(): null | string | undefined {
    return document.querySelector('p')?.textContent;
}

beforeEach(async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    await render(<NameForm />);
});

afterEach(async () => {
    await unmountAll();
    vi.unstubAllGlobals();
});

describe('checks of the fields a visitor typed in', () => {
    it('says nothing about a field that is only passed', async () => {
        await leaveField();
        expect(shownError()).toBe('');
    });

    it('checks a field on leaving it after typing and clears the error while it is repaired', async () => {
        await typeInto('name', 'Jo');
        expect(shownError()).toBe('');
        await leaveField();
        expect(shownError()).toBe(MISSING);
        await typeInto('name', 'John');
        expect(shownError()).toBe('');
    });
});
