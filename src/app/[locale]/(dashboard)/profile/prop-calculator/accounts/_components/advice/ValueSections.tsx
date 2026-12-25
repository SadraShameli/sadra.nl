'use client';

import { type ReactNode } from 'react';

import { InfoNote } from '~/components/InfoNote';
import { Button } from '~/components/ui/button';
import { useText } from '~/lib/i18n/useText';

import { ValueSectionKind } from './adviceValueModel';
import { NextTradeTable } from './NextTradeTable';
import { type ValueFigures } from './outlookFigures';
import {
    PendingRiskCandidates,
    RiskCandidatesTable,
} from './RiskCandidatesTable';
import { AdviceValuesPhase, type AdviceValuesState } from './useAccountAdvice';

export function NextTradeValue({
    figures,
}: {
    readonly figures: null | ValueFigures;
}) {
    return (
        <NextTradeTable
            isLoading={figures === null}
            swings={figures?.swings ?? []}
            tree={figures?.tree ?? null}
        />
    );
}

export function RiskCandidates({
    figures,
}: {
    readonly figures: null | ValueFigures;
}) {
    const { t } = useText('propAccountDetail');
    if (figures === null) return <PendingRiskCandidates />;
    const { candidates } = figures;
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

export function valuesProblemOf(values: AdviceValuesState): ReactNode {
    switch (values.phase) {
        case AdviceValuesPhase.Failed:
        case AdviceValuesPhase.Unavailable: {
            return (
                <ValuesProblem
                    reason={values.reason}
                    retry={
                        values.phase === AdviceValuesPhase.Failed
                            ? values.retry
                            : null
                    }
                />
            );
        }
        case AdviceValuesPhase.Idle: {
            return <ValuesProblem reason={null} retry={null} />;
        }
        case AdviceValuesPhase.Loading:
        case AdviceValuesPhase.Ready: {
            return null;
        }
    }
}

function ValuesProblem({
    reason,
    retry,
}: {
    readonly reason: null | string;
    readonly retry: (() => void) | null;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <InfoNote>
                {reason === null
                    ? t('advicePanel.values.idle')
                    : t('shared.leftOut', { reason })}
            </InfoNote>
            {retry !== null && (
                <Button
                    className="self-start"
                    onClick={retry}
                    variant="outline"
                >
                    {t('advicePanel.values.retry')}
                </Button>
            )}
        </div>
    );
}
