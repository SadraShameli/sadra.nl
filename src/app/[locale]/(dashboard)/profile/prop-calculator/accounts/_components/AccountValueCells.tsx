import { type ReactNode } from 'react';

import {
    ExpectedPayoutsKind,
    type ExpectedPayoutsView,
    type NextActionView,
    NextPayoutKind,
    type NextPayoutView,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { EstimateText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EstimateText';
import { ComputingFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { MissingValue } from '~/components/MissingValue';
import { Badge } from '~/components/ui/badge';
import InfoPopover from '~/components/ui/info-popover';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { AccountAction } from '~/lib/prop-calculator/advisor';
import { routes } from '~/lib/site/routes';

const LINK_CLASS = 'font-medium underline underline-offset-4';

export function ExpectedPayoutsValue({
    expectedPayouts,
}: {
    readonly expectedPayouts: ExpectedPayoutsView;
}) {
    switch (expectedPayouts.kind) {
        case ExpectedPayoutsKind.NotValued: {
            return <MissingValue reason={sentenceOf(expectedPayouts.reason)} />;
        }
        case ExpectedPayoutsKind.Pending: {
            return <ComputingFigure />;
        }
        case ExpectedPayoutsKind.Ready: {
            return <EstimateText text={expectedPayouts.text} />;
        }
    }
}

export function NextActionFigure({
    accountId,
    action,
}: {
    readonly accountId: string;
    readonly action: NextActionView;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <WithReason
            reason={action.reason === null ? null : sentenceOf(action.reason)}
            title={t('values.nextAction.reasonTitle')}
        >
            <span data-action={action.action}>
                <NextActionText accountId={accountId} action={action} />
            </span>
        </WithReason>
    );
}

export function NextPayoutFigure({
    nextPayout,
}: {
    readonly nextPayout: NextPayoutView;
}) {
    const { t } = useText('propAccountDetail');
    const title = t('values.estimatedHow');
    switch (nextPayout.kind) {
        case NextPayoutKind.InDays: {
            return (
                <>
                    <WithReason reason={nextPayout.note} title={title}>
                        <span>{nextPayout.headline ?? nextPayout.text}</span>
                        {nextPayout.isSoon && (
                            <Badge data-soon="true">
                                {t('values.nextPayout.soon')}
                            </Badge>
                        )}
                    </WithReason>
                    {nextPayout.detail !== null && nextPayout.detail !== '' && (
                        <p className="ml-auto max-w-44 text-xs text-pretty whitespace-normal text-muted-foreground">
                            {nextPayout.detail}
                        </p>
                    )}
                </>
            );
        }
        case NextPayoutKind.NoPayout: {
            return nextPayout.payingShare === null ? (
                <WithReason reason={sentenceOf(nextPayout.text)} title={title}>
                    <Link
                        className={LINK_CLASS}
                        href={routes.propCalculator.accounts.review}
                    >
                        {t('values.nextPayout.newBalance')}
                    </Link>
                </WithReason>
            ) : (
                <span className="text-muted-foreground">{nextPayout.text}</span>
            );
        }
        case NextPayoutKind.NotFunded: {
            return (
                <span className="text-muted-foreground">{nextPayout.text}</span>
            );
        }
        case NextPayoutKind.NotValued: {
            return <MissingValue reason={sentenceOf(nextPayout.text)} />;
        }
        case NextPayoutKind.Now: {
            return (
                <WithReason reason={nextPayout.note} title={title}>
                    <span>{nextPayout.text}</span>
                </WithReason>
            );
        }
        case NextPayoutKind.Pending: {
            return <ComputingFigure />;
        }
    }
}

function NextActionText({
    accountId,
    action: { action, text },
}: {
    readonly accountId: string;
    readonly action: NextActionView;
}) {
    switch (action) {
        case AccountAction.EnterSnapshot: {
            return (
                <Link
                    className={LINK_CLASS}
                    href={routes.propCalculator.accounts.review}
                >
                    {text}
                </Link>
            );
        }
        case AccountAction.NotModeled:
        case AccountAction.StopForToday:
        case AccountAction.Suspended:
        case AccountAction.Trade: {
            return text;
        }
        case AccountAction.RequestPayout:
        case AccountAction.Retire: {
            return (
                <Link
                    className={LINK_CLASS}
                    href={routes.propCalculator.accounts.detail(accountId)}
                >
                    {text}
                </Link>
            );
        }
    }
}

function WithReason({
    children,
    reason,
    title,
}: {
    readonly children: ReactNode;
    readonly reason: null | string;
    readonly title: string;
}) {
    return (
        <span className="inline-flex items-center gap-1.5">
            {children}
            {reason !== null && (
                <InfoPopover className="shrink-0" title={title}>
                    {reason}
                </InfoPopover>
            )}
        </span>
    );
}
