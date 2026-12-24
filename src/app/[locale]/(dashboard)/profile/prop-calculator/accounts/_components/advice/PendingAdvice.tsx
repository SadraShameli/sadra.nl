'use client';

import { type ReactNode } from 'react';

import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { PendingPage } from '~/components/PendingPage';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { SkeletonText } from '~/components/ui/skeleton';
import { type MessageKey } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

import { DecisionLog } from './DecisionLog';
import {
    DEFAULT_ENTRY_INSTRUMENT,
    InstrumentStopEntry,
} from './InstrumentStopEntry';
import { OptimaTable } from './OptimaTable';
import { ProposedRiskCheck } from './ProposedRiskCheck';
import { PendingRiskCandidates } from './RiskCandidatesTable';
import { EMPTY_RISK_CHECK_INPUTS } from './riskCheckModel';
import { RungTable } from './RungTable';

const PENDING_LIMIT_LENGTHS = [45, 70, 60] as const;
const PENDING_TREE_LENGTHS = [35, 48, 50, 62] as const;
const REASON_WIDTHS = ['w-96', 'w-80', 'w-72'] as const;

export function PendingAdvice({
    storedSolves = <PendingLine className="w-80" />,
}: {
    readonly storedSolves?: ReactNode;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <PendingPage>
            <ToolPanel
                className="app-prop-accounts__advice"
                contentClassName="gap-6"
                info={<SkeletonText />}
                title={t('advicePanel.title')}
            >
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        <SkeletonText className="w-48" />
                    </PanelSubheading>
                    <PendingLine className="w-72" />
                </div>
                <p className="text-sm">
                    <PendingSentence
                        className="w-32"
                        write={(action) =>
                            t('advicePanel.nextAction', { action })
                        }
                    />
                </p>
                <PendingSection name="optima">
                    <OptimaTable isLoading rows={[]} />
                </PendingSection>
                <PendingSection name="dp">{storedSolves}</PendingSection>
                <PendingSection name="reasons">
                    <ul className="flex flex-col gap-1 text-sm">
                        {REASON_WIDTHS.map((width) => (
                            <li key={width}>
                                <SkeletonText className={width} />
                            </li>
                        ))}
                    </ul>
                </PendingSection>
                <PendingSection name="today">
                    <PendingDailyPlan />
                </PendingSection>
                <PendingSection name="nextTrade">
                    <PendingNextTrade />
                </PendingSection>
                <PendingSection name="candidates">
                    <PendingRiskCandidates />
                </PendingSection>
                <PendingSection name="riskCheck">
                    <ProposedRiskCheck
                        accountId=""
                        check={null}
                        inputMessage={null}
                        inputs={EMPTY_RISK_CHECK_INPUTS}
                        notRunReason={null}
                        occurredOn=""
                        onChange={ignoreInput}
                        recorded={null}
                    />
                </PendingSection>
                <PendingSection name="payout">
                    <PendingLine className="w-72" />
                </PendingSection>
                <PendingProvenance />
                <PendingSection name="decisions">
                    <DecisionLog
                        accountId=""
                        decidedOn=""
                        decisions={undefined}
                        stepCents={DEFAULT_RULEBOOK.eval.roundingStepCents}
                        suggestion={null}
                    />
                </PendingSection>
            </ToolPanel>
        </PendingPage>
    );
}

export function PendingAdviceNotice() {
    return (
        <PendingPage>
            <ToolPanel
                className="app-prop-accounts__advice"
                title={<SkeletonText className="w-80" />}
            >
                <StatusRow
                    detail={<PendingText characters={90} />}
                    title={<PendingText characters={50} />}
                    tone={StatusTone.Neutral}
                />
                <PendingProvenance />
            </ToolPanel>
        </PendingPage>
    );
}

export function PendingNextTrade() {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-3">
            <ul className="flex list-none flex-col gap-1">
                <li className="flex flex-col gap-0.5 text-sm">
                    <span>
                        <PendingText characters={150} />
                    </span>
                    <span>
                        <PendingText characters={70} />
                    </span>
                </li>
            </ul>
            <div className="flex flex-col gap-1 text-sm">
                {PENDING_TREE_LENGTHS.map((characters) => (
                    <p key={characters}>
                        <PendingText characters={characters} />
                    </p>
                ))}
                <p className="text-muted-foreground">
                    {t('adviceValue.valueBasis')}
                </p>
            </div>
            <InfoNote>
                <SkeletonText className="w-56" />
            </InfoNote>
        </div>
    );
}

function ignoreInput(): void {
    return;
}

function PendingDailyPlan() {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <RungTable
                label={t('advicePanel.dailyPlan.rungs')}
                rungs={[]}
            />
            <ul className="flex flex-col gap-1 text-sm">
                {PENDING_LIMIT_LENGTHS.map((characters) => (
                    <li key={characters}>
                        <PendingText characters={characters} />
                    </li>
                ))}
            </ul>
            <PendingLine className="w-64" />
            <InstrumentStopEntry
                instrument={DEFAULT_ENTRY_INSTRUMENT}
                instrumentId="pending-card-instrument"
                onInstrumentChange={ignoreInput}
                onStopInputChange={ignoreInput}
                stopId="pending-card-stop"
                stopInput=""
            />
        </div>
    );
}

function PendingLine({ className }: { readonly className: string }) {
    return (
        <p className="text-sm">
            <SkeletonText className={className} />
        </p>
    );
}

function PendingProvenance() {
    return (
        <div className="flex flex-col gap-1 text-xs">
            <p>
                <PendingText characters={110} />
            </p>
            <div className="flex h-8 items-center">
                <SkeletonText className="w-48" />
            </div>
        </div>
    );
}

function PendingSection({
    children,
    name,
}: {
    readonly children: ReactNode;
    readonly name: MessageKey<'propAccountDetail.advicePanel.section'>;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <section className="flex flex-col gap-2">
            <PanelSubheading>
                {t(`advicePanel.section.${name}`)}
            </PanelSubheading>
            {children}
        </section>
    );
}
