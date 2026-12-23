import { useText } from '~/lib/i18n/useText';
import { type BustDiagnosis } from '~/lib/prop-accounts/conduct';
import { accountsPartText } from '~/lib/prop-accounts/core';

export function BustDiagnosisCard({
    diagnosis,
}: {
    readonly diagnosis: BustDiagnosis;
}) {
    const { t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    return (
        <div className="flex flex-col gap-2 text-sm">
            <p className="font-medium">
                {t(`state.bust.kind.${diagnosis.kind}`)}
            </p>
            {diagnosis.evidence.length === 0 ? (
                <p className="text-muted-foreground">{t('state.bust.empty')}</p>
            ) : (
                <ul className="flex flex-col gap-1 text-muted-foreground">
                    {diagnosis.evidence.map((item, index) => (
                        <li key={`${item.kind}-${String(index)}`}>
                            {accountsPartText(accountsText, item.detail)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
