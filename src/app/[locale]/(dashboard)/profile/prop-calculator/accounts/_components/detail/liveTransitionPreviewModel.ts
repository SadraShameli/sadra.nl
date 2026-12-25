import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    type LiveTransitionPreview,
    LiveTransitionPreviewKind,
} from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    LiveApplicabilityNote,
    LiveStateApproximation,
} from '~/lib/prop-calculator/firms';

export enum LiveTransitionPreviewCardKind {
    Credit = 'credit',
    LiveStart = 'live-start',
    NotModeled = 'not-modeled',
}

export interface LiveTransitionPreviewCardModel {
    readonly caveats: readonly string[];
    readonly headline: string;
    readonly kind: LiveTransitionPreviewCardKind;
    readonly lines: readonly string[];
}

export function liveTransitionPreviewCardOf(
    text: AccountDetailText,
    engineText: EngineText,
    preview: LiveTransitionPreview,
): LiveTransitionPreviewCardModel {
    const { format, t } = text;
    switch (preview.kind) {
        case LiveTransitionPreviewKind.DocumentedLiveStart: {
            const { range } = preview;
            const caveats: string[] = [];
            const note = noteText(text, engineText, preview.note);
            if (note !== null) caveats.push(note);
            if (preview.approximation !== null) {
                caveats.push(
                    t(`liveMove.approximation.${preview.approximation}`),
                );
            } else if (preview.isApproximation) {
                caveats.push(t('liveMove.approximation.unverified'));
            }
            return {
                caveats,
                headline: preview.isInertAtAccountSize
                    ? t('liveMove.start.always', {
                          amount: format.currency(range.highest),
                      })
                    : t('liveMove.start.range', {
                          highest: format.currency(range.highest),
                          lowest: format.currency(range.lowest),
                      }),
                kind: LiveTransitionPreviewCardKind.LiveStart,
                lines:
                    preview.isInertAtAccountSize ||
                    preview.approximation ===
                        LiveStateApproximation.ReserveAndLfaProgressDefaulted
                        ? []
                        : [
                              t('liveMove.start.headline', {
                                  amount: format.currency(
                                      preview.startingBalance,
                                  ),
                              }),
                          ],
            };
        }
        case LiveTransitionPreviewKind.LucidDailyCredit: {
            const caveats: string[] = [];
            const note = noteText(text, engineText, preview.note);
            if (note !== null) caveats.push(note);
            if (preview.isApproximation) {
                caveats.push(t('liveMove.approximation.unverified'));
            }
            const lines = [
                t('liveMove.credit.buffer', {
                    above: format.currency(preview.simProfitAboveBuffer),
                    buffer: format.currency(preview.buffer),
                }),
                t('liveMove.credit.gross', {
                    amount: format.currency(preview.creditGross),
                }),
            ];
            if (preview.isCapped) {
                lines.push(
                    t('liveMove.credit.cap', {
                        cap: format.currency(preview.cap),
                    }),
                );
            }
            return {
                caveats,
                headline: t('liveMove.credit.headline', {
                    amount: format.currency(preview.creditNet),
                }),
                kind: LiveTransitionPreviewCardKind.Credit,
                lines,
            };
        }
        case LiveTransitionPreviewKind.NotModeled: {
            return {
                caveats: [],
                headline: t(`liveMove.notModeled.${preview.reason}`),
                kind: LiveTransitionPreviewCardKind.NotModeled,
                lines: [],
            };
        }
    }
}

function noteText(
    { t }: AccountDetailText,
    engineText: EngineText,
    note: LiveApplicabilityNote | null,
): null | string {
    switch (note) {
        case LiveApplicabilityNote.AlphaPrimeNotModeled:
        case LiveApplicabilityNote.ApexUserPasteOnly:
        case LiveApplicabilityNote.FundedNextFlexTriggerConflict:
        case LiveApplicabilityNote.FundedNextTwoQuoteInference:
        case LiveApplicabilityNote.MffuRapidEodLiveContractLimitDisputed:
        case LiveApplicabilityNote.TptDevelopmentOnlyOnPlacement:
        case null: {
            return null;
        }
        case LiveApplicabilityNote.LucidDailyTransitionPayoutIsPastCash: {
            return engineText.t(`simulator.liveTransfer.note.${note}`);
        }
        case LiveApplicabilityNote.TopStepLfaEligibleJurisdictionAssumed: {
            return t('liveMove.topstepJurisdiction');
        }
    }
}
