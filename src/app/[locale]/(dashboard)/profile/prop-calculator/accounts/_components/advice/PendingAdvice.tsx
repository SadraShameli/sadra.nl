'use client';

import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import { DetailList } from '~/components/DetailList';
import { PendingPage } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import {
    DEFAULT_ENTRY_INSTRUMENT,
    InstrumentStopEntry,
} from './InstrumentStopEntry';
import { ProposedRiskCheck } from './ProposedRiskCheck';
import { EMPTY_RISK_CHECK_INPUTS } from './riskCheckModel';
import { RungTable } from './RungTable';

const PENDING_PAYOUT_STEPS = [1, 2, 3, 4] as const;

export function PendingAdviceToday() {
    const { t } = useText('propAccountDetail');
    return (
        <PendingPage>
            <ToolPanel
                actions={
                    <Button disabled size="sm" type="button" variant="outline">
                        <SkeletonText className="w-20" />
                    </Button>
                }
                className="app-prop-accounts__advice"
                description={<PendingText characters={60} />}
                info={<SkeletonText />}
                title={t('advicePanel.section.today')}
            >
                <RungTable
                    label={t('advicePanel.dailyPlan.rungs')}
                    rungs={[]}
                />
                <DetailList
                    items={[
                        {
                            id: 'loss',
                            label: t('advicePanel.dailyPlan.dailyLossCap'),
                            value: <SkeletonText className="w-32" />,
                        },
                    ]}
                />
                <p className="text-sm">
                    <PendingText characters={90} />
                </p>
                <InstrumentStopEntry
                    instrument={DEFAULT_ENTRY_INSTRUMENT}
                    instrumentId="pending-card-instrument"
                    onInstrumentChange={ignoreInput}
                    onStopInputChange={ignoreInput}
                    stopId="pending-card-stop"
                    stopInput=""
                >
                    <Button disabled type="button" variant="outline">
                        {t('advicePanel.dailyPlan.sizeInContracts')}
                    </Button>
                </InstrumentStopEntry>
            </ToolPanel>
            <ToolPanel title={t('advicePanel.section.riskCheck')}>
                <ProposedRiskCheck
                    accountId=""
                    check={null}
                    cushion={null}
                    inputMessage={null}
                    inputs={EMPTY_RISK_CHECK_INPUTS}
                    notRunReason={null}
                    occurredOn=""
                    onChange={ignoreInput}
                    recorded={null}
                    risk={null}
                />
            </ToolPanel>
            <ToolPanel
                actions={
                    <Button disabled size="sm" type="button" variant="outline">
                        {t('state.planPayout.button')}
                    </Button>
                }
                title={t('advicePanel.section.payout')}
            >
                <ul className="flex flex-col gap-2 text-sm">
                    {PENDING_PAYOUT_STEPS.map((step) => (
                        <li key={step}>
                            <SkeletonText className="w-72" />
                        </li>
                    ))}
                </ul>
            </ToolPanel>
        </PendingPage>
    );
}

function ignoreInput(): void {
    return;
}
