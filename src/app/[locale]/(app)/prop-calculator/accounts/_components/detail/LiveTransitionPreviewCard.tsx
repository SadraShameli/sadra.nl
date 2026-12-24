import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type Plan } from '~/lib/prop-calculator';
import {
    liveTransitionPreview,
    type ReconstructedAccount,
} from '~/lib/prop-calculator/advisor';

import { liveTransitionPreviewCardOf } from './liveTransitionPreviewModel';

export function LiveTransitionPreviewCard({
    account,
    plan,
}: {
    readonly account: ReconstructedAccount;
    readonly plan: Plan;
}) {
    const text = useText('propAccountDetail');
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
        <div className="flex flex-col gap-2 text-sm">
            <p>{model.headline}</p>
            {model.lines.map((line, index) => (
                <p className="text-muted-foreground" key={String(index)}>
                    {line}
                </p>
            ))}
            {model.caveats.length > 0 && (
                <ul className="flex list-disc flex-col gap-1 pl-5 text-xs text-muted-foreground">
                    {model.caveats.map((caveat, index) => (
                        <li key={String(index)}>{caveat}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}
