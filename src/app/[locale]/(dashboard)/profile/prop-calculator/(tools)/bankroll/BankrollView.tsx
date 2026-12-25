'use client';

import { useEffect } from 'react';

import { BatchCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BatchCard';
import { LeversCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/LeversCard';
import { PayoutBasisText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/PayoutBasisText';
import { ProjectionCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/ProjectionCard';
import { RulebookSourceNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/RulebookSourceNotice';
import { SameEvCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SameEvCard';
import { SetupCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SetupCard';
import { SpendPayoutCurveCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SpendPayoutCurveCard';
import { TwoStrategiesCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/TwoStrategiesCard';
import { useBankrollFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollFields';
import { useBankrollVariant } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant';
import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { replacePageParameters } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorUrlSync';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import {
    pageOwnedParametersOf,
    ToolId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSearch } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSearch';
import {
    ToolRulebookStatus,
    useToolRulebook,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';
import { PageTabs } from '~/components/PageTabs';
import { useIsPagePending } from '~/components/PendingPage';
import { useText } from '~/lib/i18n/useText';
import { CENTS_PER_DOLLAR } from '~/lib/prop-calculator';
import { minimumPayoutRequest } from '~/lib/prop-calculator/core';

enum BankrollTab {
    Attempts = 'attempts',
    Compare = 'compare',
    LookAhead = 'look-ahead',
    WhatIf = 'what-if',
}

export function BankrollView() {
    return (
        <ToolSearch>{(search) => <BankrollTool search={search} />}</ToolSearch>
    );
}

function BankrollTool({ search }: { readonly search: string }) {
    const { t } = useText('propToolPages.bankroll.tab');
    const isPending = useIsPagePending();
    const { state } = useCalculatorInputs();
    const { status } = useToolRulebook();
    const { rulebook, rulebookSource, variant } = useBankrollVariant();
    const fields = useBankrollFields(search);
    const { query } = fields;

    useEffect(() => {
        if (isPending) return;
        const url = new URL(window.location.href);
        replacePageParameters(
            url.searchParams,
            pageOwnedParametersOf(ToolId.Bankroll),
            new URLSearchParams(query),
        );
        if (url.href !== window.location.href) {
            window.history.replaceState(null, '', url.href);
        }
    }, [isPending, query]);

    return (
        <>
            <ToolPageHeading pageQuery={query} toolId={ToolId.Bankroll} />
            <div className="flex flex-col gap-6">
                <InputsSummary />
                <RulebookSourceNotice source={rulebookSource} />
                <SetupCard
                    fields={fields}
                    payoutBasis={
                        <PayoutBasisText
                            basis={{
                                cushion: state.plan.resolveRetainedCushion(
                                    variant.policy.retainedCushionRequest ??
                                        undefined,
                                ),
                                isEntered: state.payoutRequestSize !== null,
                                payout: Math.max(
                                    state.payoutRequestSize ??
                                        rulebook.payout.requestCents /
                                            CENTS_PER_DOLLAR,
                                    minimumPayoutRequest(state.plan),
                                ),
                                source: rulebookSource,
                            }}
                            isRulebookLoading={
                                status === ToolRulebookStatus.Loading
                            }
                        />
                    }
                />
                <PageTabs
                    className="-mt-1 gap-5"
                    defaultValue={BankrollTab.LookAhead}
                    keepsOpenedTabs
                    tabs={[
                        {
                            content: <ProjectionCard fields={fields} />,
                            label: t(BankrollTab.LookAhead),
                            value: BankrollTab.LookAhead,
                        },
                        {
                            content: (
                                <div className="flex flex-col gap-6">
                                    <TwoStrategiesCard fields={fields} />
                                    <SameEvCard fields={fields} />
                                </div>
                            ),
                            label: t(BankrollTab.Compare),
                            value: BankrollTab.Compare,
                        },
                        {
                            content: <LeversCard fields={fields} />,
                            label: t(BankrollTab.WhatIf),
                            value: BankrollTab.WhatIf,
                        },
                        {
                            content: (
                                <div className="flex flex-col gap-6">
                                    <SpendPayoutCurveCard fields={fields} />
                                    <BatchCard fields={fields} />
                                </div>
                            ),
                            label: t(BankrollTab.Attempts),
                            value: BankrollTab.Attempts,
                        },
                    ]}
                />
            </div>
        </>
    );
}
