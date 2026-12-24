import { useText } from '~/lib/i18n/useText';

import { type PayoutAdviceViewModel } from './adviceViewModel';

export function PayoutAdviceCard({
    view,
}: {
    readonly view: PayoutAdviceViewModel;
}) {
    const { format, t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-1 text-sm">
            <p>{view.documentedText}</p>
            {view.noticeText !== null && (
                <p className="text-muted-foreground">{view.noticeText}</p>
            )}
            {view.withdrawableText !== null && <p>{view.withdrawableText}</p>}
            {view.capTexts.length > 0 && (
                <ul className="list-disc pl-4 text-muted-foreground">
                    {view.capTexts.map((text, index) => (
                        <li key={String(index)}>{text}</li>
                    ))}
                </ul>
            )}
            {view.engineHorizonCredit !== null && (
                <p>
                    {t('advicePanel.payout.horizonCredit', {
                        amount: format.currency(view.engineHorizonCredit, 2),
                    })}
                </p>
            )}
            {view.netAfterSplit !== null && (
                <p>
                    {t('advicePanel.payout.netAfterSplit', {
                        amount: format.currency(view.netAfterSplit, 2),
                    })}
                </p>
            )}
        </div>
    );
}
