'use client';

import { type ReactNode } from 'react';

import { InfoNote } from '~/components/InfoNote';
import { Button } from '~/components/ui/button';
import { Skeleton } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import { type AdviceValueView, ValueSectionKind } from './adviceValueModel';
import { EvSwingRow } from './EvSwingRow';
import { OneStepTree } from './OneStepTree';
import { RiskCandidatesTable } from './RiskCandidatesTable';
import { AdviceValuesPhase, type AdviceValuesState } from './useAccountAdvice';

export function NextTradeValue({
    valueView,
}: {
    readonly valueView: AdviceValueView;
}) {
    const { t } = useText('propAccountDetail');
    if (valueView.swings.length === 0) {
        return <InfoNote>{t('advicePanel.values.noTrade')}</InfoNote>;
    }
    return (
        <div className="flex flex-col gap-3">
            <ul className="flex list-none flex-col gap-1">
                {valueView.swings.map((swing) => (
                    <EvSwingRow
                        key={
                            swing.kind === ValueSectionKind.Ready
                                ? swing.row.index
                                : swing.index
                        }
                        view={swing}
                    />
                ))}
            </ul>
            {valueView.tree !== null && <OneStepTree tree={valueView.tree} />}
            {valueView.boundaryNote !== null && (
                <InfoNote
                    info={valueView.boundaryNote}
                    infoTitle={t('advicePanel.values.valuationAssumption')}
                >
                    {t('advicePanel.values.valuationAssumption')}
                </InfoNote>
            )}
        </div>
    );
}

export function RiskCandidates({
    valueView,
}: {
    readonly valueView: AdviceValueView;
}) {
    const { t } = useText('propAccountDetail');
    const { candidates } = valueView;
    if (candidates === null) {
        return <InfoNote>{t('advicePanel.candidates.none')}</InfoNote>;
    }
    switch (candidates.kind) {
        case ValueSectionKind.Failed: {
            return (
                <InfoNote>
                    {t('shared.leftOut', { reason: candidates.reason })}
                </InfoNote>
            );
        }
        case ValueSectionKind.NotModeled: {
            return (
                <InfoNote>{t('advicePanel.candidates.notModeled')}</InfoNote>
            );
        }
        case ValueSectionKind.Ready: {
            return <RiskCandidatesTable view={candidates.view} />;
        }
    }
}

export function ValuesNotice({
    children,
    isLive,
    runNote = null,
    values,
}: {
    readonly children: ReactNode;
    readonly isLive: boolean;
    readonly runNote?: null | string;
    readonly values: AdviceValuesState;
}) {
    const { t } = useText('propAccountDetail');
    if (isLive) {
        return <InfoNote>{t('adviceValue.noLiveValue')}</InfoNote>;
    }
    switch (values.phase) {
        case AdviceValuesPhase.Failed: {
            return (
                <div className="flex flex-col gap-2">
                    <InfoNote>
                        {t('shared.leftOut', { reason: values.reason })}
                    </InfoNote>
                    <Button
                        className="self-start"
                        onClick={values.retry}
                        variant="outline"
                    >
                        {t('advicePanel.values.retry')}
                    </Button>
                </div>
            );
        }
        case AdviceValuesPhase.Idle: {
            return <InfoNote>{t('advicePanel.values.idle')}</InfoNote>;
        }
        case AdviceValuesPhase.Loading: {
            return (
                <div
                    aria-busy="true"
                    aria-label={t('advicePanel.values.computing')}
                >
                    <Skeleton className="h-16 w-full" />
                </div>
            );
        }
        case AdviceValuesPhase.Ready: {
            return (
                <div className="flex flex-col gap-2">
                    {children}
                    {runNote !== null && (
                        <InfoNote
                            info={runNote}
                            infoTitle={t('advicePanel.values.runSettings')}
                        >
                            {t('advicePanel.values.runSettingsAndAssumptions')}
                        </InfoNote>
                    )}
                </div>
            );
        }
        case AdviceValuesPhase.Unavailable: {
            return (
                <InfoNote>
                    {t('shared.leftOut', { reason: values.reason })}
                </InfoNote>
            );
        }
    }
}
