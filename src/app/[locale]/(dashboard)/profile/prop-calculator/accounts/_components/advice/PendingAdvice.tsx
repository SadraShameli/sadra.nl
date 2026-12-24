'use client';

import { type ReactNode } from 'react';

import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { PanelSubheading } from '~/components/PanelSubheading';
import { PendingPage } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { SkeletonText } from '~/components/ui/skeleton';
import { type MessageKey } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

import { DecisionLog } from './DecisionLog';
import { OptimaTable } from './OptimaTable';
import { ProposedRiskCheck } from './ProposedRiskCheck';
import { PendingRiskCandidates } from './RiskCandidatesTable';
import { EMPTY_RISK_CHECK_INPUTS } from './riskCheckModel';

const REASON_WIDTHS = ['w-96', 'w-80', 'w-72'] as const;

export function PendingAdvice() {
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
                <PendingSection name="dp">
                    <PendingLine className="w-80" />
                </PendingSection>
                <PendingSection name="reasons">
                    <ul className="flex flex-col gap-1 text-sm">
                        {REASON_WIDTHS.map((width) => (
                            <li key={width}>
                                <SkeletonText className={width} />
                            </li>
                        ))}
                    </ul>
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

export function PendingNextTrade() {
    return (
        <ul className="flex list-none flex-col gap-1">
            <li className="flex flex-col gap-0.5 text-sm">
                <span>
                    <SkeletonText className="w-full" />
                </span>
                <span>
                    <SkeletonText className="w-80" />
                </span>
            </li>
        </ul>
    );
}

function ignoreInput(): void {
    return;
}

function PendingLine({ className }: { readonly className: string }) {
    return (
        <p className="text-sm">
            <SkeletonText className={className} />
        </p>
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
