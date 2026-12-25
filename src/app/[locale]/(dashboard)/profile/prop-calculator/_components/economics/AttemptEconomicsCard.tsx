import { useId } from 'react';

import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { DetailList, DetailListLayout } from '~/components/DetailList';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { NetBasis } from '~/lib/prop-calculator/economics';

import {
    type AttemptEconomicsCardModel,
    type AttemptEconomicsDecompositionRow,
    attemptEconomicsLabels,
    AttemptEconomicsRowId,
} from './attemptEconomicsModel';

const EVAL_ROWS: ReadonlySet<AttemptEconomicsRowId> = new Set([
    AttemptEconomicsRowId.BreakevenPassRate,
    AttemptEconomicsRowId.PerAttemptPass,
]);

interface AttemptEconomicsCardProperties {
    fundedHorizonDays: number;
    hasEval: boolean;
    model: AttemptEconomicsCardModel | null;
}

export default function AttemptEconomicsCard({
    fundedHorizonDays,
    hasEval,
    model,
}: AttemptEconomicsCardProperties) {
    const headingId = useId();
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = useText('propToolPages.economics');
    return (
        <section
            aria-labelledby={headingId}
            className="app-prop-calculator__attempt-economics flex flex-col gap-3"
            data-testid="attempt-economics-card"
        >
            <PanelSubheading id={headingId}>{t('title')}</PanelSubheading>
            {model?.reason ? (
                <p className="m-0 text-sm text-ink-muted">{model.reason}</p>
            ) : (
                <DetailList
                    className="tabular-nums"
                    items={(model === null
                        ? pendingRows(toolText, fundedHorizonDays)
                        : (model.decomposition ?? [])
                    )
                        .filter(({ id }) => hasEval || !EVAL_ROWS.has(id))
                        .map((row) => ({
                            id: row.id,
                            info: row.infoText,
                            label: row.label,
                            value:
                                model === null ? (
                                    <SkeletonText className="w-40" />
                                ) : (
                                    <ValueOrMissing
                                        reason={toolsText.t(
                                            'missingReason.simulatedFinite',
                                        )}
                                        value={row.valueText}
                                    />
                                ),
                        }))}
                    layout={DetailListLayout.Stacked}
                />
            )}
        </section>
    );
}

function pendingRows(
    toolText: ToolPagesText,
    fundedHorizonDays: number,
): readonly AttemptEconomicsDecompositionRow[] {
    return attemptEconomicsLabels(toolText, {
        basis: NetBasis.CreditFree,
        fundedHorizonDays,
        hasLiveTransfer: false,
    }).map((row) => ({ ...row, valueText: null }));
}
