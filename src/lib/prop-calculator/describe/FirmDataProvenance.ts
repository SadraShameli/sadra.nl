import { type MessageKey } from '~/lib/i18n/Translator';
import { FirmId } from '~/lib/prop-calculator/core';

export interface FirmDataProvenanceEntry {
    readonly openItems: readonly FirmOpenItem[];
    readonly source: string;
    readonly verifiedOn: string;
}

export type FirmOpenItem = MessageKey<'propEngine.describe.firmOpenItem'>;

const FIRM_DATA_PROVENANCE: Readonly<Record<FirmId, FirmDataProvenanceEntry>> =
    {
        [FirmId.AlphaFutures]: {
            openItems: ['alphaScalingDailyLossLimit', 'alphaAdvancedMaxLoss'],
            source: '.claude/prop-firms/alphafutures/README.md',
            verifiedOn: '2026-09-26',
        },
        [FirmId.Apex]: {
            openItems: ['apexPagesBlocked'],
            source: '.claude/prop-firms/apex/README.md',
            verifiedOn: '2026-09-23',
        },
        [FirmId.E8Futures]: {
            openItems: ['e8ScalingAfterLosingDay', 'e8ResetFee'],
            source: '.claude/prop-firms/e8futures/README.md',
            verifiedOn: '2026-09-19',
        },
        [FirmId.FtmoFutures]: {
            openItems: ['ftmoConfiguratorLogin', 'ftmoSimFundedTerms'],
            source: '.claude/prop-firms/ftmo-futures/README.md',
            verifiedOn: '2026-10-02',
        },
        [FirmId.FundedNext]: {
            openItems: ['fundedNextInstantWait', 'fundedNextResetFee'],
            source: '.claude/prop-firms/fundednext/README.md',
            verifiedOn: '2026-10-02',
        },
        [FirmId.Lucid]: {
            openItems: ['lucidTraderAgreement', 'lucidPagesBlocked'],
            source: '.claude/prop-firms/lucid/README.md',
            verifiedOn: '2026-09-24',
        },
        [FirmId.Mffu]: {
            openItems: ['mffuTraderAgreement'],
            source: '.claude/prop-firms/mffu/README.md',
            verifiedOn: '2026-10-02',
        },
        [FirmId.TopStep]: {
            openItems: [
                'topstepActivationDiscount',
                'topstepConsistencyBoundary',
                'topstepProPayoutCap',
            ],
            source: '.claude/prop-firms/topstep/README.md',
            verifiedOn: '2026-10-02',
        },
        [FirmId.Tpt]: {
            openItems: ['tptPricingBlocked'],
            source: '.claude/prop-firms/tpt/README.md',
            verifiedOn: '2026-09-20',
        },
        [FirmId.Tradeify]: {
            openItems: [
                'tradeifySelectResetFee',
                'tradeifyLightningPayoutBasis',
                'tradeifyLightningConsistency',
            ],
            source: '.claude/prop-firms/tradeify/README.md',
            verifiedOn: '2026-09-26',
        },
        [FirmId.Vest]: {
            openItems: [
                'vestTermsUnread',
                'vestLeverageConflict',
                'vestEvalFees',
            ],
            source: '.claude/prop-firms/vest/README.md',
            verifiedOn: '2026-11-23',
        },
    };

export function firmDataProvenance(firmId: FirmId): FirmDataProvenanceEntry {
    return FIRM_DATA_PROVENANCE[firmId];
}
