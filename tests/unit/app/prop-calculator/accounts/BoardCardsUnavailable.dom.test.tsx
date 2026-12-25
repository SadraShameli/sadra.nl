import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ExposureCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/ExposureCard';
import {
    type ExposureCardModel,
    type ReadinessBoardCardModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { ReadinessBoardCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/ReadinessBoardCard';

type UnavailableRow = ExposureCardModel['unavailable'][number];

const LEDGER_ONLY_REASON = 'you only keep track of the money here';

const NO_SNAPSHOT_REASON = 'it has no balance yet';

function exposure(unavailable: readonly UnavailableRow[]): ExposureCardModel {
    return {
        accounts: [],
        disclosures: ['Exposure compares risk with cushion.'],
        groups: [],
        unavailable,
    };
}

function ledgerOnly(): UnavailableRow {
    return {
        account: 'Hola',
        isAwaitingSnapshot: false,
        key: 'hola',
        reason: LEDGER_ONLY_REASON,
    };
}

function readiness(
    unavailable: readonly UnavailableRow[],
): ReadinessBoardCardModel {
    return {
        disclosure: 'Eligible means the documented request can be made now.',
        liveAccounts: [],
        liveAccountsWithoutRules: [],
        notFundedCount: 0,
        rows: [],
        unavailable,
    };
}

function unsnapshotted(): UnavailableRow {
    return {
        account: 'Alpha',
        isAwaitingSnapshot: true,
        key: 'alpha',
        reason: NO_SNAPSHOT_REASON,
    };
}

describe('board cards whose every account is unavailable', () => {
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

    function leftOut(): readonly string[] {
        return [
            ...container.querySelectorAll(
                ':scope [aria-label="Not in this table"] li',
            ),
        ].map((item) => item.textContent);
    }

    it('lists each account without an exposure with its reason when a balance would not fix it', () => {
        act(() => {
            root.render(
                <ExposureCard
                    model={exposure([ledgerOnly(), unsnapshotted()])}
                />,
            );
        });
        expect(container.textContent).not.toContain('Enter balances');
        expect(leftOut()).toEqual([
            'Hola: You only keep track of the money here.',
            'Alpha: It has no balance yet.',
        ]);
    });

    it('asks for balances on the exposure card when every account only lacks a snapshot', () => {
        act(() => {
            root.render(<ExposureCard model={exposure([unsnapshotted()])} />);
        });
        expect(container.textContent).toContain('Enter balances first');
        expect(container.querySelector('table')).toBeNull();
    });

    it('lists each funded account without payout readiness with its reason when a balance would not fix it', () => {
        act(() => {
            root.render(
                <ReadinessBoardCard model={readiness([ledgerOnly()])} />,
            );
        });
        expect(container.textContent).not.toContain('Enter balances');
        expect(leftOut()).toEqual([
            'Hola: You only keep track of the money here.',
        ]);
    });

    it('says that a live account is not in the payout table', () => {
        act(() => {
            root.render(
                <ReadinessBoardCard
                    model={{
                        ...readiness([ledgerOnly()]),
                        liveAccounts: ['Bravo'],
                    }}
                />,
            );
        });
        expect(container.textContent).toContain(
            'Bravo is live and not in this table. You get an alert when it can pay out.',
        );
    });

    it('promises no alert for a live account whose live rules are not known', () => {
        act(() => {
            root.render(
                <ReadinessBoardCard
                    model={{
                        ...readiness([ledgerOnly()]),
                        liveAccounts: ['Bravo'],
                        liveAccountsWithoutRules: ['Delta', 'Echo'],
                    }}
                />,
            );
        });
        expect(container.textContent).toContain(
            'Bravo is live and not in this table. You get an alert when it can pay out. Delta, Echo are live and not in this table. The live rules of these plans are not known here, so you get no alert.',
        );
    });

    it('asks for balances on payout readiness when every funded account only lacks a snapshot, and says no funded account when there is none', () => {
        act(() => {
            root.render(
                <ReadinessBoardCard model={readiness([unsnapshotted()])} />,
            );
        });
        expect(container.textContent).toContain('Enter balances first');
        expect(container.querySelector('table')).toBeNull();
        act(() => {
            root.render(<ReadinessBoardCard model={readiness([])} />);
        });
        expect(container.textContent).toContain('No funded accounts yet');
        expect(container.textContent).not.toContain('Enter balances');
    });
});
