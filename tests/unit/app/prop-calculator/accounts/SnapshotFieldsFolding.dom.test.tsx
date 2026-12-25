import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    emptySnapshotFormValues,
    parseSnapshotForm,
    SnapshotFormResultKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/snapshotFieldRules';
import { SnapshotFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/SnapshotFields';
import {
    AccountStage,
    SnapshotField,
    snapshotFieldRules,
} from '~/lib/prop-accounts';
import { ALL_FIRMS } from '~/lib/prop-calculator';

const PLAN = ALL_FIRMS.flatMap((firm) => firm.plans).find(
    (candidate) => !candidate.isInstantFunded,
);
if (PLAN === undefined) throw new Error('no eval plan in the registry');
const RULES = snapshotFieldRules(PLAN, AccountStage.Eval);
const FIELD = SnapshotField.EvalBestDayProfit;

function SavedForm({ isChecked }: { readonly isChecked: boolean }) {
    const [values, setValues] = useState({
        ...emptySnapshotFormValues('2026-09-21'),
        [FIELD]: 'abc',
    });
    const parsed = parseSnapshotForm(values, RULES);
    return (
        <SnapshotFields
            areOptionalFieldsFolded
            fieldWarnings={[]}
            formIssues={[]}
            formWarnings={[]}
            issues={
                isChecked && parsed.kind === SnapshotFormResultKind.Invalid
                    ? parsed.issues
                    : []
            }
            onChange={(field, value) => {
                setValues((current) => ({ ...current, [field]: value }));
            }}
            rules={RULES}
            values={values}
        />
    );
}

function typeInto(input: HTMLInputElement, value: string) {
    act(() => {
        Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
        )?.set?.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

describe('SnapshotFields with folded optional fields', () => {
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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function render(isChecked: boolean) {
        act(() => {
            root.render(<SavedForm isChecked={isChecked} />);
        });
    }

    function field(): HTMLInputElement {
        const input = container.querySelector<HTMLInputElement>(
            `#snapshot-${FIELD}`,
        );
        if (input === null) throw new Error('no optional field');
        return input;
    }

    it('opens the optional fields for one with a mistake, and keeps it in place while it is corrected', () => {
        render(false);
        expect(field().closest('.hidden')).not.toBeNull();

        render(true);
        const input = field();
        expect(input.closest('.hidden')).toBeNull();
        act(() => {
            input.focus();
        });
        for (const text of ['1', '12', '123.', '123.5']) {
            typeInto(input, text);
            expect(field()).toBe(input);
            expect(input.closest('.hidden')).toBeNull();
            expect(document.activeElement).toBe(input);
        }
    });
});
