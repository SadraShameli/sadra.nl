import { useMemo } from 'react';

import {
    type FromStateDetail,
    FromStateDetailKind,
    fromStateDetailRequestsOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/fromStateDetail';
import { useAccountFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/useAccountFigures';
import {
    KeepOrStartAgain,
    ValueNow,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/ValueOutlook';
import { useOverviewWorker } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/useOverviewWorker';
import { AccountStage, type PersonalRules } from '~/lib/prop-accounts';
import { type Plan } from '~/lib/prop-calculator';
import {
    type AccountSnapshotInput,
    type MeasuredRebuyLag,
    NO_PENDING_PAYOUT_COUNTS,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';

const FROM_STATE_NOT_MODELED_TEXT = 'This plan cannot be calculated.';

export function NextPayoutSectionWithWorker({
    input,
    measuredRebuyLag,
    personalRules,
    plan,
    rulebook,
}: {
    readonly input: AccountSnapshotInput;
    readonly measuredRebuyLag: MeasuredRebuyLag | null;
    readonly personalRules?: null | PersonalRules;
    readonly plan: Plan;
    readonly rulebook: RulebookParameters;
}) {
    const requests = useMemo(
        () =>
            fromStateDetailRequestsOf({
                input,
                measuredRebuyLag,
                pendingPayoutCounts: NO_PENDING_PAYOUT_COUNTS,
                personalMaxRiskPerTrade: null,
                personalRules,
                plan,
                rulebook,
            }),
        [input, measuredRebuyLag, personalRules, plan, rulebook],
    );
    const engineRequests = useMemo(
        () =>
            requests === null
                ? []
                : [requests.account, requests.retire, requests.chain],
        [requests],
    );
    const engine = useOverviewWorker(engineRequests);
    const detail: FromStateDetail =
        requests === null
            ? {
                  kind: FromStateDetailKind.Unavailable,
                  reason: FROM_STATE_NOT_MODELED_TEXT,
              }
            : { engine, kind: FromStateDetailKind.Ready, requests };
    const { isRunning, outlook } = useAccountFigures({
        accountId: 'account-a',
        columns: undefined,
        detail,
        stage: AccountStage.Funded,
        userId: 'user-a',
    });
    if (outlook === null) return <p>{FROM_STATE_NOT_MODELED_TEXT}</p>;
    return (
        <>
            <ValueNow isComputing={isRunning} view={outlook.account} />
            <KeepOrStartAgain
                chain={outlook.chain}
                isComputing={isRunning}
                retire={outlook.retire}
            />
        </>
    );
}
