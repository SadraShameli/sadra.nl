'use client';

import { useEffect, useMemo, useState } from 'react';

import {
    type BankrollViewState,
    decodeBankrollViewState,
    encodeBankrollViewState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollUrlState';
import { BatchCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BatchCard';
import { LeversCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/LeversCard';
import { ProjectionCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/ProjectionCard';
import { RulebookSourceNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/RulebookSourceNotice';
import { SameEvCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SameEvCard';
import { SetupCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SetupCard';
import { SpendPayoutCurveCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SpendPayoutCurveCard';
import { TwoStrategiesCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/TwoStrategiesCard';
import { useBankrollVariant } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant';
import { replacePageParameters } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorUrlSync';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import {
    pageOwnedParametersOf,
    ToolId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSearch } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSearch';
import { useIsPagePending } from '~/components/PendingPage';

export function BankrollView() {
    return (
        <ToolSearch>{(search) => <BankrollTool search={search} />}</ToolSearch>
    );
}

function BankrollTool({ search }: { readonly search: string }) {
    const isPending = useIsPagePending();
    const { rulebookSource } = useBankrollVariant();
    const [state, setState] = useState<BankrollViewState>(() =>
        decodeBankrollViewState(new URLSearchParams(search)),
    );

    const pageQuery = useMemo(() => encodeBankrollViewState(state), [state]);

    useEffect(() => {
        if (isPending) return;
        const url = new URL(window.location.href);
        replacePageParameters(
            url.searchParams,
            pageOwnedParametersOf(ToolId.Bankroll),
            new URLSearchParams(pageQuery),
        );
        if (url.href !== window.location.href) {
            window.history.replaceState(null, '', url.href);
        }
    }, [isPending, pageQuery]);

    const change = (patch: Partial<BankrollViewState>): void => {
        setState((current) => ({ ...current, ...patch }));
    };

    return (
        <>
            <ToolPageHeading pageQuery={pageQuery} toolId={ToolId.Bankroll} />
            <div className="mb-10 flex flex-col gap-8">
                <InputsSummary />
                <RulebookSourceNotice source={rulebookSource} />
                <SetupCard onChange={change} state={state} />
                <ProjectionCard onChange={change} state={state} />
                <TwoStrategiesCard onChange={change} state={state} />
                <BatchCard />
                <SameEvCard />
                <LeversCard />
                <SpendPayoutCurveCard />
            </div>
        </>
    );
}
