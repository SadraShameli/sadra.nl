import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type AssumptionView,
    provenanceTextOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceViewModel';
import { AssumptionsList } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AssumptionsList';
import { ProvenanceLine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/ProvenanceLine';
import { FirmId } from '~/lib/prop-calculator';
import {
    type AdviceProvenance,
    AdviceSource,
    AssumptionBias,
    SizingObjective,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import { firmDataProvenance } from '~/lib/prop-calculator/describe';
import { findFirm } from '~/lib/prop-calculator/firms';
import { FLEX_PAYOUT_BASE_NOTE } from '~/lib/prop-calculator/firms/notes/openItems';

import { ACCOUNT_DETAIL_TEXT } from '../../../../stubs/accountDetailText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';
import { openDisclosure } from './openDisclosure';

const PROVENANCE: AdviceProvenance = {
    computedAt: '2026-09-27',
    firmDataDate: '2026-10-02',
    objective: SizingObjective.MonthlyNet,
    planRulesFingerprint: 'abc123def456',
    seed: 42,
    snapshotDate: '2026-09-26',
    solverVersion: null,
    source: AdviceSource.FundedSweepFresh,
    startBasis: StartBasis.Fresh,
    trials: 20_000,
};

describe('the provenance line reads in words (PT-108 step 5, F-125, F-126)', () => {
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

    function render(
        provenance: AdviceProvenance,
        firmId: FirmId = FirmId.TopStep,
    ) {
        act(() => {
            root.render(
                <ProvenanceLine firmId={firmId} provenance={provenance} />,
            );
        });
    }

    it('prints typed labels for the source and the start basis, never the enum values', () => {
        render(PROVENANCE);

        const text = container.textContent;
        expect(text).toContain('Funded trading, new account');
        expect(text).toContain('with a new account');
        expect(text).not.toContain('funded-sweep-fresh');
    });

    it('wraps a long plan rules fingerprint instead of widening the page on a phone', () => {
        const fingerprint = 'a'.repeat(64);
        render({ ...PROVENANCE, planRulesFingerprint: fingerprint });

        const line = [...container.querySelectorAll('p')].find((paragraph) =>
            paragraph.textContent.includes(fingerprint),
        );
        expect(line?.classList.contains('wrap-break-word')).toBe(true);
    });

    it('labels a from-state basis as the current state', () => {
        render({
            ...PROVENANCE,
            source: AdviceSource.LadderSearchFromState,
            startBasis: StartBasis.FromState,
        });

        const text = container.textContent;
        expect(text).toContain('Best ladder, from now on');
        expect(text).toContain('from now on');
        expect(text).not.toContain('from-state');
    });

    it('says the figures were simulated with the trial count and the seed', () => {
        render(PROVENANCE);

        expect(container.textContent).toContain(
            '20,000 simulations (number 42)',
        );
    });

    it('says no simulation ran when the advice carries no trials', () => {
        render({ ...PROVENANCE, seed: null, trials: null });

        const text = container.textContent;
        expect(text).toContain('not simulated');
        expect(text).not.toContain('seed');
    });

    it('shows the plan rules fingerprint when the advice carries one', () => {
        render(PROVENANCE);

        expect(container.textContent).toContain(
            'version of the plan rules abc123def456',
        );
    });

    it('says firm data is unverified when there is no verification date', () => {
        render({ ...PROVENANCE, firmDataDate: null });

        expect(container.textContent).toContain(
            'rules of the firm not checked',
        );
        expect(container.textContent).not.toContain(
            'rules of the firm checked on',
        );
    });

    it('shows the verification date when there is one', () => {
        render(PROVENANCE);

        expect(container.textContent).toContain(
            'rules of the firm checked on 2 Oct 2026',
        );
    });

    it('names the open questions about Topstep behind a count', () => {
        render(PROVENANCE);

        const items = openDisclosure(
            container,
            `${String(firmDataProvenance(FirmId.TopStep).openItems.length)} open questions`,
        ).textContent;
        expect(items).toContain('3 open questions');
        expect(items).toContain('discount is not published');
    });

    it('says how the FundedNext Flex cap after the first payout is read', () => {
        render(PROVENANCE, FirmId.FundedNext);

        const items = openDisclosure(
            container,
            provenanceTextOf(
                ACCOUNT_DETAIL_TEXT,
                ENGINE_TEXT,
                PROVENANCE,
                firmDataProvenance(FirmId.FundedNext).openItems,
            ).openItemsSummary,
        ).textContent;
        expect(items).toContain(FLEX_PAYOUT_BASE_NOTE);
        expect(findFirm(FirmId.FundedNext)?.notes).toContain(
            FLEX_PAYOUT_BASE_NOTE,
        );
    });

    it('says the Tradeify quote on kept passes was not read again', () => {
        const { openItems } = provenanceTextOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            PROVENANCE,
            firmDataProvenance(FirmId.Tradeify).openItems,
        );

        expect(openItems.join(' ')).toMatch(
            /You can keep a passed eval for later, but it is not known for how long/,
        );
    });

    it("names Apex's own open item, not another firm's", () => {
        render(PROVENANCE, FirmId.Apex);

        const items = openDisclosure(
            container,
            provenanceTextOf(
                ACCOUNT_DETAIL_TEXT,
                ENGINE_TEXT,
                PROVENANCE,
                firmDataProvenance(FirmId.Apex).openItems,
            ).openItemsSummary,
        ).textContent;
        expect(items).toContain('could not be checked again');
        expect(items).not.toContain('U32');
    });
});

describe('provenanceTextOf (PT-108 step 5)', () => {
    it('says a firm with no open items has none', () => {
        const text = provenanceTextOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            PROVENANCE,
            [],
        );

        expect(text.openItemsSummary).toBe('no open questions');
        expect(text.openItems).toEqual([]);
    });

    it('counts one open item in the singular', () => {
        const text = provenanceTextOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            PROVENANCE,
            ['alphaAdvancedMaxLoss'],
        );

        expect(text.openItemsSummary).toBe('1 open question');
    });

    it('carries the source and start labels among its parts', () => {
        const text = provenanceTextOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            PROVENANCE,
            [],
        );

        expect(text.parts).toContain('Funded trading, new account');
        expect(text.parts).toContain('with a new account');
    });
});

describe('the assumptions list badges firm data that is unverified (PT-108 step 5, F-125)', () => {
    let container: HTMLDivElement;
    let root: Root;

    const ASSUMPTIONS: readonly AssumptionView[] = [
        { bias: AssumptionBias.Optimistic, text: 'Triggers are not checked.' },
    ];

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

    function badges(): string[] {
        return [...container.querySelectorAll('span')]
            .map((span) => span.textContent)
            .filter((text) => text === 'Not checked');
    }

    function render(isFirmDataUnverified: boolean, list = ASSUMPTIONS) {
        act(() => {
            root.render(
                <AssumptionsList
                    assumptions={list}
                    isFirmDataUnverified={isFirmDataUnverified}
                />,
            );
        });
    }

    it('shows an "unverified" badge beside the assumptions when the firm data has no verification date', () => {
        render(true);

        expect(badges()).toEqual(['Not checked']);
        expect(container.textContent).toContain('Triggers are not checked.');
    });

    it('shows the badge even when no input was defaulted', () => {
        render(true, []);

        expect(badges()).toEqual(['Not checked']);
        expect(container.textContent).toContain(
            'Everything you filled in was used',
        );
    });

    it('shows no badge when the firm data is verified', () => {
        render(false);

        expect(badges()).toEqual([]);
    });
});
