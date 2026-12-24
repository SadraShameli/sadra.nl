import {
    payoutPlannerLinkForAccount,
    type PayoutPlannerLinkInput,
    PayoutPlannerLinkKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/payoutPlannerLinkForAccount';
import { InfoNote } from '~/components/InfoNote';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';

export function PlanPayoutLink(properties: PayoutPlannerLinkInput) {
    const { t } = useText('propAccountDetail');
    const link = payoutPlannerLinkForAccount(properties);
    switch (link.kind) {
        case PayoutPlannerLinkKind.Link: {
            return (
                <div>
                    <Button asChild variant="outline">
                        <Link href={link.href}>
                            {t('state.planPayout.button')}
                        </Link>
                    </Button>
                </div>
            );
        }
        case PayoutPlannerLinkKind.Refused: {
            return (
                <InfoNote>
                    {t(`state.planPayout.refusal.${link.refusal}`)}
                </InfoNote>
            );
        }
    }
}
