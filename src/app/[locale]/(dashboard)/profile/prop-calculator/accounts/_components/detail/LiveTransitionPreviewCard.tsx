import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type Plan } from '~/lib/prop-calculator';
import {
    liveTransitionPreview,
    type ReconstructedAccount,
} from '~/lib/prop-calculator/advisor';

import { DetailSection } from './DetailParts';
import { liveTransitionPreviewCardOf } from './liveTransitionPreviewModel';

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
    const model = useMemo(
        () =>
            liveTransitionPreviewCardOf(
                text,
                engineText,
                liveTransitionPreview(plan, account),
            ),
        [account, engineText, plan, text],
    );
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
