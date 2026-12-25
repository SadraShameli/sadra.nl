import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MetaFieldInput } from '~/app/[locale]/(dashboard)/profile/accounting/_components/MetaFieldInput';
import { ZodLocale } from '~/components/ZodLocale';
import {
    CredentialKind,
    CredentialRegistry,
    MetaFieldType,
} from '~/lib/accounting/credentials/index';
import { credentialMetaProblems } from '~/lib/schemas/accounting';

import { typeInto } from '../../components/formDialog';

const FIELD = {
    key: 'profileId',
    labelKey: 'wiseProfile',
    type: MetaFieldType.Number,
} as const;

const saved = vi.fn<(value: unknown) => void>();

function NumberField() {
    const [value, setValue] = useState<unknown>(12);
    return (
        <MetaFieldInput
            credentialKind={CredentialKind.Wise}
            field={FIELD}
            meta={{}}
            onChange={(next) => {
                saved(next);
                setValue(next);
            }}
            secret=""
            value={value}
        />
    );
}

describe('a number setting of a connection', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        saved.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => root.render(<NumberField />));
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    function field(): HTMLInputElement {
        const input = container.querySelector('input');
        if (input === null) throw new Error('no input');
        return input;
    }

    it('keeps text that is no number and does not save it as empty', () => {
        typeInto(field(), 'twelve');

        expect(field().value).toBe('twelve');
        expect(saved).toHaveBeenLastCalledWith(Infinity);
    });

    it('asks for a number when such text would be saved', () => {
        act(() => root.render(<ZodLocale />));
        const wise = CredentialRegistry.instance.get(CredentialKind.Wise);
        if (wise === undefined) throw new Error('Wise is not registered');
        vi.spyOn(CredentialRegistry.instance, 'get').mockReturnValue({
            ...wise,
            metaFields: [FIELD],
        });

        expect(
            credentialMetaProblems(CredentialKind.Wise, {
                profileId: Infinity,
            }).map(({ message }) => message),
        ).toEqual([expect.stringContaining('validation.enterNumber')]);
    });

    it('reads a number and leaves an empty field empty', () => {
        typeInto(field(), '34');
        expect(saved).toHaveBeenLastCalledWith(34);
        typeInto(field(), '');
        expect(saved).toHaveBeenLastCalledWith(undefined);
    });
});
