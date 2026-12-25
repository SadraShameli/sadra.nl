import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    ExpectedPayoutsValue,
    NextPayoutFigure,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountValueCells';
import {
    type AccountValueColumns,
    EvPerAttemptKind,
    ExpectedPayoutsKind,
    NextPayoutKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { AccountAction } from '~/lib/prop-calculator/advisor';

function pendingColumns(): AccountValueColumns {
    return {
        action: {
            action: AccountAction.EnterSnapshot,
            reason: null,
            text: 'Enter a snapshot',
        },
        atRisk: null,
        evPerAttempt: { kind: EvPerAttemptKind.Pending },
        expectedPayouts: { kind: ExpectedPayoutsKind.Pending },
        nextPayout: {
            days: null,
            detail: null,
            headline: null,
            isSoon: false,
            kind: NextPayoutKind.Pending,
            note: null,
            payingShare: null,
            text: 'Computing',
        },
    };
}

describe('the value cells of an account', () => {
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

    it('marks a figure that is still being calculated and draws nothing else', () => {
        act(() => {
            root.render(
                <>
                    <ExpectedPayoutsValue
                        expectedPayouts={pendingColumns().expectedPayouts}
                    />
                    <NextPayoutFigure
                        nextPayout={pendingColumns().nextPayout}
                    />
                </>,
            );
        });
        expect(
            container.querySelectorAll('[data-slot="skeleton"]'),
        ).toHaveLength(2);
        expect(container.querySelector('p, button')).toBeNull();
    });
});
