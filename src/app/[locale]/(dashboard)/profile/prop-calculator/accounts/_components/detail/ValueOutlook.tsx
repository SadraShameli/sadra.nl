import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { AccountFromStateDetails } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AccountFromStateDetails';
import {
    type AccountFromStateModel,
    AccountFromStateViewKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/accountFromStateModel';
import { DetailList, DetailListLayout } from '~/components/DetailList';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useText } from '~/lib/i18n/useText';

import { type OutlookViews } from './accountFigures';
import {
    type ChainPositionView,
    ChainPositionViewKind,
    type RetireModel,
    type RetireView,
    RetireViewKind,
} from './fromStateDetail';
import {
    PendingChain,
    PendingFromState,
    PendingRetire,
} from './PendingDetailParts';

export function KeepOrStartAgain({
    chain,
    isComputing,
    retire,
}: Pick<OutlookViews, 'chain' | 'retire'> & {
    readonly isComputing: boolean;
}) {
    const { t } = useText('propAccountDetail');
    const model = retire.kind === RetireViewKind.Ready ? retire.model : null;
    const assumptions =
        chain.kind === ChainPositionViewKind.Ready
            ? chain.model.eligibleAssumptions
            : null;
    return (
        <ToolPanel
            info={
                <>
                    {model !== null && <p>{model.comparedWith}</p>}
                    {model?.liveTransferNotes.map((line, index) => (
                        <p key={String(index)}>{line}</p>
                    ))}
                    {assumptions !== null && (
                        <>
                            <p>{assumptions.heading}</p>
                            {assumptions.lines.map((line, index) => (
                                <p key={String(index)}>{line}</p>
                            ))}
                        </>
                    )}
                </>
            }
            isComputing={isComputing}
            title={t('fromState.retire.title')}
        >
            <RetireAnswer view={retire} />
            <ChainPosition view={chain} />
        </ToolPanel>
    );
}

export function ValueNow({
    isAskingBalance = false,
    isComputing,
    isEval = false,
    view,
}: {
    readonly isAskingBalance?: boolean;
    readonly isComputing: boolean;
    readonly isEval?: boolean;
    readonly view: OutlookViews['account'];
}) {
    const { t } = useText('propAccountDetail');
    return (
        <ToolPanel
            info={
                <>
                    <p>{t('fromState.personalRules.note')}</p>
                    <p>{t('values.nextPayout.averaged')}</p>
                    <p>{t('adviceValue.margin')}</p>
                </>
            }
            isComputing={isComputing}
            title={t('state.section.valueAndPayout')}
        >
            {view.kind === AccountFromStateViewKind.Pending && (
                <PendingFromState
                    hasNextPayout={!isAskingBalance}
                    isEval={isEval}
                />
            )}
            {(view.kind === AccountFromStateViewKind.Failed ||
                view.kind === AccountFromStateViewKind.Refused) && (
                <SimulationFailureNotice message={view.reason} />
            )}
            {view.kind === AccountFromStateViewKind.Ready && (
                <AccountFromStateDetails
                    model={
                        isAskingBalance
                            ? withoutNextPayout(view.model)
                            : view.model
                    }
                />
            )}
        </ToolPanel>
    );
}

function ChainPosition({ view }: { readonly view: ChainPositionView }) {
    const { t } = useText('propAccountDetail');
    switch (view.kind) {
        case ChainPositionViewKind.Pending: {
            return (
                <>
                    <PanelSubheading>
                        {t('fromState.chain.title')}
                    </PanelSubheading>
                    <PendingChain />
                </>
            );
        }
        case ChainPositionViewKind.Ready: {
            const { steps, unavailable } = view.model;
            return (
                <>
                    <PanelSubheading>
                        {t('fromState.chain.title')}
                    </PanelSubheading>
                    <DetailList
                        items={steps.map((step) => ({
                            id: step.label ?? 'account',
                            label: step.label ?? t('fromState.chain.account'),
                            value: step.isAccount ? (
                                <strong>{step.amount}</strong>
                            ) : (
                                step.amount
                            ),
                        }))}
                        label={t('fromState.chain.title')}
                        layout={DetailListLayout.Wide}
                    />
                    {unavailable.map((entry) => (
                        <InfoNote key={entry.step}>
                            {t('fromState.chain.unavailable', {
                                reason: entry.reason,
                                step: entry.step,
                            })}
                        </InfoNote>
                    ))}
                </>
            );
        }
        case ChainPositionViewKind.Unavailable: {
            return <SimulationFailureNotice message={view.reason} />;
        }
    }
}

function RetireAnswer({ view }: { readonly view: RetireView }) {
    switch (view.kind) {
        case RetireViewKind.Failed:
        case RetireViewKind.Refused: {
            return <SimulationFailureNotice message={view.reason} />;
        }
        case RetireViewKind.Pending: {
            return <PendingRetire />;
        }
        case RetireViewKind.Ready: {
            return <RetireFigures model={view.model} />;
        }
    }
}

function RetireFigures({ model }: { readonly model: RetireModel }) {
    const { t } = useText('propAccountDetail');
    return (
        <>
            <p className="text-sm">
                <span className="font-medium">{sentenceOf(model.verdict)}</span>
                {model.reason !== null && (
                    <span className="text-ink-muted">{` ${model.reason}`}</span>
                )}
            </p>
            <StatStrip
                items={[
                    {
                        caption: model.keepRate.margin,
                        id: 'keep',
                        label: t('fromState.retire.keeping'),
                        value: model.keepRate.amount,
                    },
                    ...(model.isComparable
                        ? [
                              {
                                  caption: model.switchRate.margin,
                                  id: 'switch',
                                  label: t('fromState.retire.freshAfterCost'),
                                  value: model.switchRate.amount,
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
        </>
    );
}

function withoutNextPayout(
    model: AccountFromStateModel,
): AccountFromStateModel {
    return { ...model, nextPayout: null };
}
