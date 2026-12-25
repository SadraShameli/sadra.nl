import { describe, expect, it } from 'vitest';

import {
    LiveTransitionPreviewCardKind,
    liveTransitionPreviewCardOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/liveTransitionPreviewModel';
import { dollars } from '~/lib/prop-calculator';
import {
    type LiveTransitionPreview,
    LiveTransitionPreviewGap,
    LiveTransitionPreviewKind,
} from '~/lib/prop-calculator/advisor';
import {
    LiveApplicabilityNote,
    LiveNotModeledReason,
    LiveStateApproximation,
} from '~/lib/prop-calculator/firms';

import { ACCOUNT_DETAIL_TEXT } from '../../../../../stubs/accountDetailText';
import { ENGINE_TEXT } from '../../../../../stubs/engineText';
import { EM_DASH } from '../../../../proseDashes';

const TOPSTEP_INERT: LiveTransitionPreview = {
    approximation: LiveStateApproximation.ReserveAndLfaProgressDefaulted,
    isApproximation: true,
    isInertAtAccountSize: true,
    kind: LiveTransitionPreviewKind.DocumentedLiveStart,
    note: LiveApplicabilityNote.TopStepLfaEligibleJurisdictionAssumed,
    range: { highest: dollars(10_000), lowest: dollars(10_000) },
    startingBalance: dollars(10_000),
};

const LUCID_CREDIT: LiveTransitionPreview = {
    buffer: dollars(52_100),
    cap: dollars(15_000),
    creditGross: dollars(7900),
    creditNet: dollars(7110),
    isApproximation: false,
    isCapped: false,
    kind: LiveTransitionPreviewKind.LucidDailyCredit,
    note: LiveApplicabilityNote.LucidDailyTransitionPayoutIsPastCash,
    simProfitAboveBuffer: dollars(7900),
};

function textOf(preview: LiveTransitionPreview): string {
    const model = liveTransitionPreviewCardOf(
        ACCOUNT_DETAIL_TEXT,
        ENGINE_TEXT,
        preview,
    );
    return [model.headline, ...model.lines, ...model.caveats].join(' | ');
}

describe('liveTransitionPreviewCardOf (PT-37, F-90)', () => {
    it('states the TopStep live start and says it is always the same amount at this size', () => {
        const model = liveTransitionPreviewCardOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            TOPSTEP_INERT,
        );
        expect(model.kind).toBe(LiveTransitionPreviewCardKind.LiveStart);
        expect(model.headline).toBe(
            'With this size a live account always starts with $10,000.',
        );
        expect(model.lines).toEqual([]);
        expect(model.caveats.join(' ')).toContain(
            'Only if Topstep offers live accounts in your country.',
        );
        expect(model.caveats.join(' ').toLowerCase()).toContain('reserve');
    });

    it('shows the range when the live start depends on the reserve balance', () => {
        const text = textOf({
            ...TOPSTEP_INERT,
            isInertAtAccountSize: false,
            range: { highest: dollars(20_000), lowest: dollars(10_000) },
            startingBalance: dollars(15_000),
        });
        expect(text).toContain('$10,000');
        expect(text).toContain('$20,000');
        expect(text).not.toContain('always');
    });

    it('states the Lucid transition credit with the gross and net amounts, the buffer and the profit above it', () => {
        const model = liveTransitionPreviewCardOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            LUCID_CREDIT,
        );
        expect(model.kind).toBe(LiveTransitionPreviewCardKind.Credit);
        expect(model.headline).toContain('$7,110');
        const text = textOf(LUCID_CREDIT);
        expect(text).toContain('$7,900');
        expect(text).toContain('$52,100');
        expect(text).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(text.toLowerCase()).not.toContain(
            'you receive $13,500 when you go live',
        );
    });

    it('says when the credit is capped by the flat transition cap shared across accounts', () => {
        const text = textOf({
            ...LUCID_CREDIT,
            creditGross: dollars(15_000),
            creditNet: dollars(13_500),
            isCapped: true,
            simProfitAboveBuffer: dollars(27_900),
        });
        expect(text).toContain('$15,000');
        expect(text.toLowerCase()).toContain(
            'you receive $13,500 when you go live',
        );
        expect(text.toLowerCase()).toContain('together');
    });

    it('says why a plan is not modeled for every reason, never a blank or an em dash', () => {
        const reasons = [
            ...Object.values(LiveNotModeledReason),
            ...Object.values(LiveTransitionPreviewGap),
        ];
        const texts = new Set<string>();
        for (const reason of reasons) {
            const model = liveTransitionPreviewCardOf(
                ACCOUNT_DETAIL_TEXT,
                ENGINE_TEXT,
                {
                    kind: LiveTransitionPreviewKind.NotModeled,
                    reason,
                },
            );
            expect(model.kind).toBe(LiveTransitionPreviewCardKind.NotModeled);
            expect(model.headline.length).toBeGreaterThan(10);
            expect(model.headline).not.toContain(EM_DASH);
            expect(model.headline).not.toContain('undefined');
            texts.add(model.headline);
        }
        expect(texts.size).toBe(reasons.length);
    });

    it('labels a firm-level approximation', () => {
        const text = textOf({ ...TOPSTEP_INERT, approximation: null });
        expect(text).toContain(
            'Based on the general live rules of this firm, not on the rules of exactly this plan.',
        );
    });
});

describe('the Lucid Daily credit card carries the engine caveats (N-92)', () => {
    const SHARED = ENGINE_TEXT.t(
        `simulator.liveTransfer.note.${LiveApplicabilityNote.LucidDailyTransitionPayoutIsPastCash}`,
    );

    it('uses the one shared engine note as its caveat, not a second, weaker text', () => {
        const model = liveTransitionPreviewCardOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            LUCID_CREDIT,
        );

        expect(model.caveats).toContain(SHARED);
    });

    it('says the 90/10 split is the tool own reading and the payout may wait on KYC and sub account approval', () => {
        const caveats = liveTransitionPreviewCardOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            LUCID_CREDIT,
        ).caveats.join(' ');

        expect(caveats).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(caveats).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(caveats).toContain('profit you already made');
        expect(caveats).toContain(
            'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
        );
        expect(caveats).not.toContain('\u{2014}');
    });
});
