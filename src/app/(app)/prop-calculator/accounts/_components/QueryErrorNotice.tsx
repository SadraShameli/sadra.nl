import { TriangleAlert } from 'lucide-react';
import { type ReactNode } from 'react';

import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import {
    type StaleCheckQuery,
    StaleDataNotice,
} from '~/components/StaleDataNotice';
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import { type TitleTag } from '~/components/ui/title-tag';

import { messageWithConsequence } from './sentenceText';

const REQUEST_FAILED = 'The request failed.';

export enum ErrorNoticeTitle {
    Account = 'The account could not be loaded',
    Accounts = 'The accounts could not be loaded',
    FirmPayoutCount = 'The firm payout count could not be loaded',
    Firms = 'Your firms could not be loaded',
    RebuyLag = 'The rebuy lag could not be measured',
    Rulebook = 'Your rulebook could not be loaded',
    Values = 'Values could not be computed',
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
    return (
        <QueryErrorNotice
            canRetry
            consequence="Every firm counts as active until they load."
            message={message}
            title="Your firm statuses could not be loaded"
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
    return (
        <QueryErrorNotice
            canRetry
            consequence="The scale gate treats your trade count as zero until it loads."
            message={message}
            title="Your journal could not be loaded"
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
                    isSameReason ? title : `${title}: ${message}`,
                    consequence,
                ]
                    .filter((part) => part !== undefined)
                    .map(withFullStop)
                    .join(' '),
            }))}
            title={
                isSameReason
                    ? `Some of your data could not be loaded: ${first.message}`
                    : 'Some of your data could not be loaded'
            }
        />
    );
}

export function QueryErrorNotice(properties: QueryErrorNoticeProperties) {
    const {
        actions,
        canRetry = properties.query !== undefined,
        className,
        onRetry,
        title,
        titleAs,
    } = properties;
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
    return (
        <QueryErrorNotice
            canRetry
            consequence="This page uses the default thresholds instead of yours until it loads."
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
    return (
        <QueryErrorNotice
            canRetry
            consequence="External firms show as an unlisted firm until they load."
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
    if (body.items !== undefined) {
        return (
            <ul
                aria-label={label}
                className="flex list-disc flex-col gap-1 pl-5"
            >
                {body.items.map((item) => (
                    <li key={item.key}>{item.text}</li>
                ))}
            </ul>
        );
    }
    const message =
        body.query === undefined
            ? body.message
            : (body.query.error?.message ?? REQUEST_FAILED);
    return body.consequence === undefined
        ? message
        : messageWithConsequence(message, body.consequence);
}

function withFullStop(text: string): string {
    return text.replace(/\.?$/, '.');
}
