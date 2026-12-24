import {
    SAMPLE_AMOUNT,
    SAMPLE_COUNT,
    SAMPLE_ERROR,
    SAMPLE_SHARE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pendingSamples';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { DetailList } from '~/components/DetailList';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledSentence } from '~/components/SampledText';
import { Card, CardContent } from '~/components/ui/card';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import {
    fundedValueToAttemptCostLabel,
    NetBasis,
    ratioToOneText,
} from '~/lib/prop-calculator/economics';

import {
    type AttemptEconomicsCardModel,
    attemptEconomicsLabels,
} from './attemptEconomicsModel';

interface AttemptEconomicsCardProperties {
    fundedHorizonDays: number;
    model: AttemptEconomicsCardModel | null;
}

export default function AttemptEconomicsCard({
    fundedHorizonDays,
    model,
}: AttemptEconomicsCardProperties) {
    const engineText = useText('propEngine');
    const toolsText = useText('propTools');
    const { t } = useText('propToolPages.economics');
    return (
        <Card
            className="app-prop-calculator__attempt-economics gap-2 px-5 py-4"
            data-testid="attempt-economics-card"
        >
            <CardContent className="flex flex-col gap-1.5 px-0">
                <PanelSubheading as="h4">{t('title')}</PanelSubheading>
                {model === null ? (
                    <PendingAttemptEconomics
                        fundedHorizonDays={fundedHorizonDays}
                    />
                ) : model.reason === null ? (
                    <>
                        <DetailList
                            className="mt-1 tabular-nums"
                            items={model.decomposition.map((row) => ({
                                id: row.id,
                                info: row.infoText,
                                label: row.label,
                                value: (
                                    <ValueOrMissing
                                        reason={toolsText.t(
                                            'missingReason.simulatedFinite',
                                        )}
                                        value={row.valueText}
                                    />
                                ),
                            }))}
                        />
                        <p className="mt-1 text-xs wrap-break-word text-muted-foreground">
                            {model.formula}
                        </p>
                        {model.economics.fundedValueToAttemptCost.value ===
                        null ? null : (
                            <p className="text-xs wrap-break-word text-muted-foreground">
                                {fundedValueToAttemptCostLabel(
                                    engineText,
                                    model.economics.fundedValueToAttemptCost
                                        .value.netToOne,
                                )}
                            </p>
                        )}
                    </>
                ) : (
                    <p className="text-xs text-muted-foreground">
                        {model.reason}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}

function PendingAttemptEconomics({
    fundedHorizonDays,
}: Pick<AttemptEconomicsCardProperties, 'fundedHorizonDays'>) {
    const toolText = useText('propToolPages');
    const engineText = useText('propEngine');
    const { format, t } = toolText;
    const sampleAmount = format.currency(SAMPLE_AMOUNT);
    const sampleCost = format.currency(SAMPLE_COUNT);
    const sampleResult = `${format.currency(-SAMPLE_COUNT)} (± ${format.currency(SAMPLE_ERROR)})`;
    const sampleShare = format.percent(SAMPLE_SHARE);
    return (
        <>
            <DetailList
                className="mt-1 tabular-nums"
                items={attemptEconomicsLabels(toolText, {
                    basis: NetBasis.CreditFree,
                    fundedHorizonDays,
                    hasLiveTransfer: false,
                }).map((row) => ({
                    id: row.id,
                    info: row.infoText,
                    label: row.label,
                    value: <SkeletonText className="w-40" />,
                }))}
            />
            <p className="mt-1 text-xs wrap-break-word text-muted-foreground">
                <SampledSentence
                    write={(sampled) =>
                        t('economics.evPerAttempt', {
                            formula: engineText.t(
                                'economics.attemptEv.formula',
                                {
                                    attemptCost: sampled(sampleCost),
                                    fundedValue: sampled(sampleAmount),
                                    pass: sampled(sampleShare),
                                    result: sampled(sampleResult),
                                },
                            ),
                        })
                    }
                />
            </p>
            <p className="text-xs wrap-break-word text-muted-foreground">
                <SampledSentence
                    write={(sampled) =>
                        engineText.t('economics.attemptEv.fundedValueToCost', {
                            ratio: sampled(ratioToOneText(engineText, 1.23)),
                        })
                    }
                />
            </p>
        </>
    );
}
