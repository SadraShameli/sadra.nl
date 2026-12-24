import { TriangleAlert } from 'lucide-react';
import { type ReactNode } from 'react';

import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import {
    type StaleCheckQuery,
    StaleDataNotice,
} from '~/components/StaleDataNotice';
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import { type TitleTag } from '~/components/ui/title-tag';
import { type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { parseEnum } from '~/lib/utilities';

import { messageWithConsequence } from './sentenceText';

export enum ErrorNoticeTitle {
    Account = 'account',
    Accounts = 'accounts',
    FirmPayoutCount = 'firm-payout-count',
    Firms = 'firms',
    RebuyLag = 'rebuy-lag',
    Rulebook = 'rulebook',
    Values = 'values',
}

export interface LoadFailure {
    readonly consequence?: string;
    readonly message: string;
    readonly title: string;
}

interface ErrorListBody {
    readonly consequence?: never;
    readonly items: readonly ErrorNoticeItem[];
    readonly message?: never;
    readonly query?: never;
}

interface ErrorMessageBody {
    readonly consequence?: string;
    readonly items?: never;
    readonly message: string;
    readonly query?: never;
}

type ErrorNoticeBodyProperties =
    ErrorListBody | ErrorMessageBody | ErrorQueryBody;

interface ErrorNoticeFrame {
    readonly actions?: ReactNode;
    readonly canRetry?: boolean;
    readonly className?: string;
    readonly onRetry?: () => void;
    readonly title?: string;
    readonly titleAs?: TitleTag;
}

interface ErrorNoticeItem {
    readonly key: string;
    readonly text: string;
}

interface ErrorQueryBody {
    readonly consequence?: string;
    readonly items?: never;
    readonly message?: never;
    readonly query: Pick<StaleCheckQuery, 'error'>;
}

type QueryErrorNoticeProperties = ErrorNoticeBodyProperties & ErrorNoticeFrame;

export function EngagementsErrorNotice({
    message,
}: {
    readonly message: string;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            canRetry
            consequence={t('shared.notice.engagements.consequence')}
            message={message}
            title={t('shared.notice.engagements.title')}
        />
    );
}

export function FirmListNotice({
    className,
    consequence,
    query,
}: {
    readonly className?: string;
    readonly consequence: string;
    readonly query: StaleCheckQuery;
}) {
    if (query.error === null) return null;
    return query.data === undefined ? (
        <QueryErrorNotice
            className={className}
            consequence={consequence}
            query={query}
            title={ErrorNoticeTitle.Firms}
        />
    ) : (
        <StaleDataNotice
            className={className}
            queries={[query]}
            subject="firm list"
        />
    );
}

export function JournalErrorNotice({ message }: { readonly message: string }) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            canRetry
            consequence={t('shared.notice.journal.consequence')}
            message={message}
            title={t('shared.notice.journal.title')}
        />
    );
}

export function LoadFailuresNotice({
    actions,
    failures,
}: {
    readonly actions?: ReactNode;
    readonly failures: readonly LoadFailure[];
}) {
    const { t, writeError } = useText('propAccountDetail');
    const [first, ...others] = failures;
    if (first === undefined) return null;
    if (others.length === 0) {
        return <QueryErrorNotice actions={actions} canRetry {...first} />;
    }
    const isSameReason = others.every(
        ({ message }) => withFullStop(message) === withFullStop(first.message),
    );
    return (
        <QueryErrorNotice
            actions={actions}
            canRetry
            items={failures.map(({ consequence, message, title }) => ({
                key: title,
                text: [
                    isSameReason
                        ? noticeTitleText(t, title)
                        : t('shared.notice.someFailed.item', {
                              reason: writeError(message),
                              title: noticeTitleText(t, title),
                          }),
                    consequence,
                ]
                    .filter((part) => part !== undefined)
                    .map(withFullStop)
                    .join(' '),
            }))}
            title={
                isSameReason
                    ? t('shared.notice.someFailed.titleWithReason', {
                          reason: writeError(first.message),
                      })
                    : t('shared.notice.someFailed.title')
            }
        />
    );
}

export function QueryErrorNotice(properties: QueryErrorNoticeProperties) {
    const { t } = useText('propAccountDetail');
    const {
        actions,
        canRetry = properties.query !== undefined,
        className,
        onRetry,
        titleAs,
    } = properties;
    const title =
        properties.title === undefined
            ? undefined
            : noticeTitleText(t, properties.title);
    return (
        <Alert className={className} variant="destructive">
            <TriangleAlert />
            {title !== undefined && (
                <AlertTitle as={titleAs}>{title}</AlertTitle>
            )}
            <AlertDescription>
                <ErrorNoticeBody body={properties} label={title} />
                {actions}
            </AlertDescription>
            {canRetry && (
                <RetryFailedLoads className="mt-2 ml-7" onRetry={onRetry} />
            )}
        </Alert>
    );
}

export function RulebookErrorNotice({ message }: { readonly message: string }) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            canRetry
            consequence={t('shared.notice.rulebookConsequence')}
            message={message}
            title={ErrorNoticeTitle.Rulebook}
        />
    );
}

export function UnlistedFirmsErrorNotice({
    message,
}: {
    readonly message: string;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            canRetry
            consequence={t('shared.notice.unlistedFirmsConsequence')}
            message={message}
            title={ErrorNoticeTitle.Firms}
        />
    );
}

function ErrorNoticeBody({
    body,
    label,
}: {
    readonly body: ErrorNoticeBodyProperties;
    readonly label: string | undefined;
}) {
    const { t, writeError } = useText('propAccountDetail');
    if (body.items !== undefined) {
        return (
            <ul
                aria-label={label}
                className="flex list-disc flex-col gap-1 pl-5"
            >
                {body.items.map((item) => (
                    <li key={item.key}>{writeError(item.text)}</li>
                ))}
            </ul>
        );
    }
    const message =
        body.query === undefined
            ? body.message
            : (body.query.error?.message ?? t('shared.requestFailed'));
    return body.consequence === undefined
        ? writeError(message)
        : messageWithConsequence(writeError(message), body.consequence);
}

function noticeTitleText(
    t: Translator<'propAccountDetail'>,
    title: string,
): string {
    const standardTitle = parseEnum(ErrorNoticeTitle, title);
    return standardTitle === null
        ? title
        : t(`shared.notice.title.${standardTitle}`);
}

function withFullStop(text: string): string {
    return text.replace(/\.?$/, '.');
}
