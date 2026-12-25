import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type Plan } from '~/lib/prop-calculator';
import {
    liveTransitionPreview,
    LiveTransitionPreviewGap,
    LiveTransitionPreviewKind,
    type LiveTransitionPreviewNotModeled,
    type ReconstructedAccount,
} from '~/lib/prop-calculator/advisor';
import { LiveNotModeledReason } from '~/lib/prop-calculator/firms';

import { DetailSection } from './DetailParts';
import { liveTransitionPreviewCardOf } from './liveTransitionPreviewModel';

const NOTHING_TO_SHOW: ReadonlySet<LiveTransitionPreviewNotModeled['reason']> =
    new Set([
        LiveNotModeledReason.AlreadyLive,
        LiveNotModeledReason.LiveTermsUnpublished,
        LiveNotModeledReason.NoStatedLivePath,
        LiveNotModeledReason.SeparateLiveProgram,
        LiveNotModeledReason.SizeNotModeled,
        LiveTransitionPreviewGap.NoFundedState,
        LiveTransitionPreviewGap.NoTransitionModel,
    ]);

export function LiveTransitionPreviewCard({
    account,
    plan,
}: {
    readonly account: ReconstructedAccount;
    readonly plan: Plan;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const engineText = useText('propEngine');
    const preview = useMemo(
        () => liveTransitionPreview(plan, account),
        [account, plan],
    );
    if (
        preview.kind === LiveTransitionPreviewKind.NotModeled &&
        NOTHING_TO_SHOW.has(preview.reason)
    ) {
        return null;
    }
    const model = liveTransitionPreviewCardOf(text, engineText, preview);
    return (
        <DetailSection id="live-preview" title={t('state.section.livePreview')}>
            <div className="flex flex-col gap-2 text-sm">
                <p className="font-medium">{model.headline}</p>
                {[...model.lines, ...model.caveats].map((line) => (
                    <p className="text-ink-muted" key={line}>
                        {line}
                    </p>
                ))}
            </div>
        </DetailSection>
    );
}
