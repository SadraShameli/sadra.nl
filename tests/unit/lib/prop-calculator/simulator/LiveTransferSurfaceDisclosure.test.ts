import { describe, expect, it } from 'vitest';

import {
    type AlphaFuturesVariant,
    findFirm,
    FirmId,
    type Fraction0to1,
    FundedNextVariant,
    InstrumentSymbol,
    type LucidVariant,
    MffuVariant,
    type Plan,
} from '~/lib/prop-calculator';
import { LiveApplicabilityNote } from '~/lib/prop-calculator/firms';
import {
    LiveTransferContinuationKind,
    liveTransferContinuationNotes,
    liveTransferContinuationText,
    liveTransferDisclosureLines,
    liveTransferHazardLines,
    liveTransferNoteText,
    liveTransferSentLiveText,
} from '~/lib/prop-calculator/simulator';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

function planOf(
    firm: FirmId,
    variant:
        AlphaFuturesVariant | FundedNextVariant | LucidVariant | MffuVariant,
): Plan {
    const plan = findFirm(firm)?.plans.find(
        (candidate) =>
            'variant' in candidate.id && candidate.id.variant === variant,
    );
    if (!plan) throw new Error(`${firm} ${variant} plan not found`);
    return plan;
}

const flex = planOf(FirmId.FundedNext, FundedNextVariant.Flex);
const mffuRapidEod = planOf(FirmId.Mffu, MffuVariant.RapidEod);
const HAZARD = 0.3 as Fraction0to1;

describe('a plan that is not modeled only because its live builder is unverified still shows its note (R-V6 a)', () => {
    it('keeps the FundedNext Flex trigger conflict note beside the valued-at-zero continuation', () => {
        expect(
            liveTransferContinuationNotes(
                flex,
                LiveTransferContinuationKind.NotModeled,
            ).map((note) => liveTransferNoteText(ENGINE_TEXT, note)),
        ).toEqual([
            ENGINE_TEXT.t(
                `simulator.liveTransfer.note.${LiveApplicabilityNote.FundedNextFlexTriggerConflict}`,
            ),
        ]);
    });

    it('puts the Flex note after the $0 continuation line in the hazard lines', () => {
        const lines = liveTransferHazardLines(
            ENGINE_TEXT,
            flex,
            HAZARD,
            InstrumentSymbol.MNQ,
            10,
        );

        expect(lines).toEqual([
            'Chance to go live after a payout: 30% (your own guess).',
            ENGINE_TEXT.t('simulator.liveTransfer.concludingPayout'),
            liveTransferContinuationText(
                ENGINE_TEXT,
                LiveTransferContinuationKind.NotModeled,
            ),
            ENGINE_TEXT.t(
                `simulator.liveTransfer.note.${LiveApplicabilityNote.FundedNextFlexTriggerConflict}`,
            ),
        ]);
    });

    it('still shows no note for a verified plan that is valued at $0 only for want of an instrument and stop', () => {
        expect(
            liveTransferContinuationNotes(
                mffuRapidEod,
                LiveTransferContinuationKind.NotModeled,
            ),
        ).toEqual([]);
    });
});

describe('the Lucid Daily and Alpha notes say what the tool assumes beyond the firm pages (R-V6 b, c)', () => {
    it('says the Lucid Daily credit is paid net of the 90/10 split, which the live page does not state, and may be paid only after KYC', () => {
        const text = ENGINE_TEXT.t(
            `simulator.liveTransfer.note.${LiveApplicabilityNote.LucidDailyTransitionPayoutIsPastCash}`,
        );

        expect(text).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(text).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(text).toContain('profit you already made');
        expect(text).not.toContain('\u{2014}');
    });

    it("calls the split the tool's own reading, names the Payouts and Funded Account articles as the pages that state 90/10 for funded accounts, and adds sub account approval to the KYC condition (N-92)", () => {
        const text = ENGINE_TEXT.t(
            `simulator.liveTransfer.note.${LiveApplicabilityNote.LucidDailyTransitionPayoutIsPastCash}`,
        );

        expect(text).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(text).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(text).not.toContain('only the');
        expect(text).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(text).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
    });

    it('says the tool does not model the Scaling Daily Loss Limit both Alpha live programs share', () => {
        const text = ENGINE_TEXT.t(
            `simulator.liveTransfer.note.${LiveApplicabilityNote.AlphaPrimeNotModeled}`,
        );

        expect(text).toContain(
            'For Alpha Futures the normal live program is used, not Alpha Prime.',
        );
        expect(text).toContain(
            'For Alpha Futures the normal live program is used, not Alpha Prime.',
        );
        expect(text).not.toContain('\u{2014}');
    });
});

describe('the share sent live is one sentence in the one hazard wording (PT-73d step 2)', () => {
    it('words the share with the funded horizon', () => {
        expect(liveTransferSentLiveText(ENGINE_TEXT, 0.413)).toBe(
            '41% of the accounts go live.',
        );
    });

    it('inserts the share line right after the assumption line and leaves the lines unchanged without it', () => {
        const withShare = liveTransferHazardLines(
            ENGINE_TEXT,
            mffuRapidEod,
            HAZARD,
            InstrumentSymbol.MNQ,
            10,
            0.413,
        );
        const without = liveTransferHazardLines(
            ENGINE_TEXT,
            mffuRapidEod,
            HAZARD,
            InstrumentSymbol.MNQ,
            10,
        );

        expect(withShare).toEqual([
            without[0],
            liveTransferSentLiveText(ENGINE_TEXT, 0.413),
            ...without.slice(1),
        ]);
    });

    it('builds the same lines from the plan-free disclosure the typed assumption stores', () => {
        const kind = LiveTransferContinuationKind.Modeled;
        const notes = liveTransferContinuationNotes(mffuRapidEod, kind);

        expect(
            liveTransferDisclosureLines(ENGINE_TEXT, {
                continuation: kind,
                hazard: HAZARD,
                notes,
                sentLiveShare: 0.413,
            }),
        ).toEqual(
            liveTransferHazardLines(
                ENGINE_TEXT,
                mffuRapidEod,
                HAZARD,
                InstrumentSymbol.MNQ,
                10,
                0.413,
            ),
        );
    });
});
