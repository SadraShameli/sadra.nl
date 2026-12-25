import { type ReactNode } from 'react';

import {
    SAMPLE_AMOUNT,
    SAMPLE_SHARE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pendingSamples';
import { SampledText } from '~/components/SampledText';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { useText } from '~/lib/i18n/useText';

import { type LabVerdict } from './labVerdict';

export function LabVerdictLines({
    label,
    verdict,
}: {
    readonly label: string;
    readonly verdict: LabVerdict<unknown> | null;
}) {
    const { format, t } = useText('propTools');
    if (verdict === null) {
        return (
            <VerdictLayout
                headline={
                    <SampledText>
                        {t.rich('lab.verdict', {
                            amount: format.currency(SAMPLE_AMOUNT),
                            kind: 'earns',
                            label,
                            scope: 'all',
                            strong: strongText,
                        })}
                    </SampledText>
                }
                survival={
                    <SampledText>
                        {t('lab.verdictWarning', {
                            percent: format.percent(SAMPLE_SHARE),
                        })}
                    </SampledText>
                }
                tone={StatusTone.Neutral}
            />
        );
    }
    const { doesOutearnAll, isMostlyFunded, result } = verdict;
    const { expectedMonthlyNet, pAtLeastFundedSurvival, trials } = result;
    const atLeastHalf = pAtLeastFundedSurvival.kHalf;
    return (
        <VerdictLayout
            headline={t.rich('lab.verdict', {
                amount: format.currency(expectedMonthlyNet),
                kind: expectedMonthlyNet < 0 ? 'loses' : 'earns',
                label,
                scope: doesOutearnAll ? 'all' : 'funded',
                strong: strongText,
            })}
            survival={
                isMostlyFunded
                    ? t('lab.verdictPass', {
                          percent: format.simulatedShare(atLeastHalf, trials),
                      })
                    : t('lab.verdictWarning', {
                          percent: format.simulatedShare(
                              1 - atLeastHalf,
                              trials,
                          ),
                      })
            }
            tone={isMostlyFunded ? StatusTone.Pass : StatusTone.Warn}
        />
    );
}

function strongText(chunks: ReactNode) {
    return <strong>{chunks}</strong>;
}

function VerdictLayout({
    headline,
    survival,
    tone,
}: {
    readonly headline: ReactNode;
    readonly survival: ReactNode;
    readonly tone: StatusTone;
}) {
    return (
        <div
            className="app-prop-calculator__strategy-lab-verdict flex flex-col gap-3"
            data-tone={tone}
        >
            <p className="m-0 text-sm text-pretty text-foreground">
                {headline}
            </p>
            <StatusRow title={survival} tone={tone} />
        </div>
    );
}
