import Link from 'next/link';

import { payoutPlannerLinkForAccount } from '~/app/(app)/prop-calculator/accounts/_components/payoutPlannerLinkForAccount';
import { Button } from '~/components/ui/button';
import { type Plan } from '~/lib/prop-calculator';
import { type AccountSnapshotInput } from '~/lib/prop-calculator/advisor';

export function PlanPayoutLink({
    input,
    plan,
}: {
    readonly input: AccountSnapshotInput;
    readonly plan: Plan;
}) {
    const href = payoutPlannerLinkForAccount(plan, input);
    return href === null ? null : (
        <div>
            <Button asChild variant="outline">
                <Link href={href}>Plan a payout for this account</Link>
            </Button>
        </div>
    );
}
