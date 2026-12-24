import Link from 'next/link';

import {
    PAYOUT_PLANNER_LINK_REFUSAL_TEXT,
    payoutPlannerLinkForAccount,
    type PayoutPlannerLinkInput,
    PayoutPlannerLinkKind,
} from '~/app/(app)/prop-calculator/accounts/_components/payoutPlannerLinkForAccount';
import { InfoNote } from '~/components/InfoNote';
import { Button } from '~/components/ui/button';

export function PlanPayoutLink(properties: PayoutPlannerLinkInput) {
    const link = payoutPlannerLinkForAccount(properties);
    switch (link.kind) {
        case PayoutPlannerLinkKind.Link: {
            return (
                <div>
                    <Button asChild variant="outline">
                        <Link href={link.href}>
                            Plan a payout for this account
                        </Link>
                    </Button>
                </div>
            );
        }
        case PayoutPlannerLinkKind.Refused: {
            return (
                <InfoNote>
                    {PAYOUT_PLANNER_LINK_REFUSAL_TEXT[link.refusal]}
                </InfoNote>
            );
        }
    }
}
