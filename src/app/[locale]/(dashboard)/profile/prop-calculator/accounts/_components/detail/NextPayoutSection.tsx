'use client';

import { useMemo } from 'react';

import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { AccountFromStateDetails } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AccountFromStateDetails';
import {
    type AccountFromStateView,
    AccountFromStateViewKind,
    accountFromStateViewOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/accountFromStateModel';
import { type SlotEngine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { useText } from '~/lib/i18n/useText';
import { TradingPhase } from '~/lib/prop-calculator';
import {
    type AccountSnapshotInput,
    type ReconstructedAccount,
    type RulebookParameters,
    SizingStage,
} from '~/lib/prop-calculator/advisor';

import {
    type ChainPositionView,
    ChainPositionViewKind,
    chainPositionViewOf,
    type FromStateDetail,
    FromStateDetailKind,
    type FromStateDetailRequests,
    payoutPathLinesOf,
    type RetireView,
    RetireViewKind,
    retireViewOf,
} from './fromStateDetail';
import {
    PendingChainPosition,
    PendingFromState,
    PendingNextPayout,
    PendingRetire,
} from './PendingDetailParts';

export function NextPayoutSection({
    account,
    detail,
    input,
    rulebook,
    rulebookError,
}: {
    readonly account: ReconstructedAccount;
    readonly detail: FromStateDetail;
    readonly input: AccountSnapshotInput;
    readonly rulebook: RulebookParameters | undefined;
    readonly rulebookError: null | string;
}) {
    const { t } = useText('propAccountDetail');
    if (rulebook === undefined) {
        return rulebookError === null ? (
            <InfoNote>{t('fromState.rulebookPending')}</InfoNote>
        ) : (
            <SimulationFailureNotice
                message={t('fromState.rulebookFailed', {
                    reason: rulebookError,
                })}
            />
        );
    }
    if (input.stage === SizingStage.Live) {
        return <InfoNote>{t('values.liveNotValued')}</InfoNote>;
    }
    switch (detail.kind) {
        case FromStateDetailKind.Pending: {
            return <PendingNextPayout phase={phaseOf(account)} />;
        }
        case FromStateDetailKind.Ready: {
            return (
                <ReadyNextPayout
                    account={account}
                    engine={detail.engine}
                    requests={detail.requests}
                />
            );
        }
        case FromStateDetailKind.Unavailable: {
            return <InfoNote>{detail.reason}</InfoNote>;
        }
    }
}

function ChainPosition({ view }: { readonly view: ChainPositionView }) {
    const { t } = useText('propAccountDetail');
    switch (view.kind) {
        case ChainPositionViewKind.Pending: {
            return (
                <PendingChainPosition>
                    <span role="status">{t('fromState.chain.pending')}</span>
                </PendingChainPosition>
            );
        }
        case ChainPositionViewKind.Ready: {
            const { above, below, eligibleAssumptions, unavailable } =
                view.model;
            return (
                <div className="flex flex-col gap-2">
                    <PanelSubheading
                        as="h4"
                        info={
                            eligibleAssumptions === null ? undefined : (
                                <>
                                    <p className="font-medium text-ink">
                                        {eligibleAssumptions.heading}
                                    </p>
                                    <ul
                                        aria-label={eligibleAssumptions.heading}
                                        className="list-disc pl-4"
                                    >
                                        {eligibleAssumptions.lines.map(
                                            (line, index) => (
                                                <li key={String(index)}>
                                                    {line}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </>
                            )
                        }
                    >
                        {t('fromState.chain.title')}
                    </PanelSubheading>
                    {above.length + below.length > 0 && (
                        <p className="m-0 text-sm text-ink">
                            {t('fromState.chain.position', {
                                above: listText(above),
                                below: listText(below),
                            })}
                        </p>
                    )}
                    {unavailable.map((entry) => (
                        <StatusRow
                            key={entry.step}
                            title={t('fromState.chain.unavailable', entry)}
                            tone={StatusTone.Neutral}
                        />
                    ))}
                </div>
            );
        }
        case ChainPositionViewKind.Unavailable: {
            return (
                <SimulationFailureNotice
                    message={t('fromState.chain.failed', {
                        reason: view.reason,
                    })}
                />
            );
        }
    }
}

function FromStateBlock({
    phase,
    view,
}: {
    readonly phase: TradingPhase;
    readonly view: AccountFromStateView;
}) {
    switch (view.kind) {
        case AccountFromStateViewKind.Failed:
        case AccountFromStateViewKind.Refused: {
            return <SimulationFailureNotice message={view.reason} />;
        }
        case AccountFromStateViewKind.Pending: {
            return <PendingFromState phase={phase} />;
        }
        case AccountFromStateViewKind.Ready: {
            return <AccountFromStateDetails model={view.model} />;
        }
    }
}

function listText(labels: readonly string[]): string {
    return labels.length === 0 ? 'none' : labels.join(', ');
}

function phaseOf(account: ReconstructedAccount): TradingPhase {
    return account.kind === TradingPhase.Eval
        ? TradingPhase.Eval
        : TradingPhase.Funded;
}

function ReadyNextPayout({
    account,
    engine,
    requests,
}: {
    readonly account: ReconstructedAccount;
    readonly engine: SlotEngine;
    readonly requests: FromStateDetailRequests;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const toolText = useText('propToolPages');
    const overviewText = useText('propOverview');
    const engineText = useText('propEngine');
    const pathLines = useMemo(
        () =>
            payoutPathLinesOf(
                toolText,
                engineText,
                account,
                requests.account.spec,
            ),
        [account, engineText, requests, toolText],
    );
    const view = accountFromStateViewOf(
        overviewText,
        engineText,
        engine,
        requests.account,
    );
    return (
        <div className="flex flex-col gap-4">
            <FromStateBlock phase={phaseOf(account)} view={view} />
            <InfoNote
                info={t('fromState.personalRules.note')}
                infoTitle={t('fromState.personalRules.title')}
            >
                {t('fromState.personalRules.simulated')}
            </InfoNote>
            {pathLines !== null && (
                <div className="flex flex-col gap-1">
                    <PanelSubheading as="h4">
                        {t('fromState.pathTitle')}
                    </PanelSubheading>
                    <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
                        {pathLines.map((line, index) => (
                            <li
                                className="first-letter:uppercase"
                                key={String(index)}
                            >
                                {line}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {view.kind === AccountFromStateViewKind.Pending && (
                <PendingChainPosition>
                    <span role="status">{t('fromState.chain.pending')}</span>
                </PendingChainPosition>
            )}
            {view.kind === AccountFromStateViewKind.Ready && (
                <ChainPosition
                    view={chainPositionViewOf(
                        toolText,
                        engineText,
                        engine,
                        requests,
                    )}
                />
            )}
            <RetireInformation
                view={retireViewOf(text, engineText, engine, requests.retire)}
            />
        </div>
    );
}

function RetireInformation({ view }: { readonly view: RetireView }) {
    const { t } = useText('propAccountDetail');
    switch (view.kind) {
        case RetireViewKind.Failed:
        case RetireViewKind.Refused: {
            return (
                <SimulationFailureNotice
                    message={t('fromState.retire.failed', {
                        reason: view.reason,
                    })}
                />
            );
        }
        case RetireViewKind.Pending: {
            return (
                <PendingRetire>
                    <span role="status">{t('fromState.retire.pending')}</span>
                </PendingRetire>
            );
        }
        case RetireViewKind.Ready: {
            const { model } = view;
            return (
                <div className="flex flex-col gap-2">
                    <PanelSubheading
                        as="h4"
                        info={
                            <>
                                <p>{model.comparedWith}</p>
                                {model.liveTransferNotes.length > 0 && (
                                    <ul
                                        aria-label={t(
                                            'fromState.retire.hazardLabel',
                                        )}
                                        className="flex flex-col gap-1"
                                    >
                                        {model.liveTransferNotes.map(
                                            (line, index) => (
                                                <li key={String(index)}>
                                                    {line}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                )}
                            </>
                        }
                    >
                        {t('fromState.retire.title')}
                    </PanelSubheading>
                    <p className="m-0 text-sm text-ink">{model.verdict}</p>
                    <StatStrip
                        items={[
                            {
                                id: 'keep',
                                label: t('fromState.retire.keeping'),
                                value: model.keepRate,
                            },
                            ...(model.isComparable
                                ? [
                                      {
                                          id: 'switch',
                                          label: t(
                                              'fromState.retire.freshAfterCost',
                                          ),
                                          value: model.switchRate,
                                      },
                                  ]
                                : []),
                            {
                                id: 'switch-cost',
                                label: t('fromState.retire.cost'),
                                value: model.switchCost,
                            },
                            {
                                id: 'remaining-days',
                                label: t('fromState.retire.daysLeft'),
                                value: model.remainingDays,
                            },
                        ]}
                        label={t('fromState.retire.title')}
                    />
                    {model.reason !== null && (
                        <InfoNote>{model.reason}</InfoNote>
                    )}
                </div>
            );
        }
    }
}
