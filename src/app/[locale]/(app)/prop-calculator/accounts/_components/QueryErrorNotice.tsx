import { TriangleAlert } from 'lucide-react';
import { type ReactNode } from 'react';

import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import { type TitleTag } from '~/components/ui/title-tag';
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

interface ErrorListBody {
    readonly consequence?: never;
    readonly items: readonly ErrorNoticeItem[];
    readonly message?: never;
}

interface ErrorMessageBody {
    readonly consequence?: string;
    readonly items?: never;
    readonly message: string;
}

interface ErrorNoticeFrame {
    readonly actions?: ReactNode;
    readonly className?: string;
    readonly title?: string;
    readonly titleAs?: TitleTag;
}

interface ErrorNoticeItem {
    readonly key: string;
    readonly text: string;
}

type QueryErrorNoticeProperties = (ErrorListBody | ErrorMessageBody) &
    ErrorNoticeFrame;

export function EngagementsErrorNotice({
    message,
}: {
    readonly message: string;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            consequence={t('shared.notice.engagements.consequence')}
            message={message}
            title={t('shared.notice.engagements.title')}
        />
    );
}

export function JournalErrorNotice({ message }: { readonly message: string }) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            consequence={t('shared.notice.journal.consequence')}
            message={message}
            title={t('shared.notice.journal.title')}
        />
    );
}

export function QueryErrorNotice(properties: QueryErrorNoticeProperties) {
    const { t } = useText('propAccountDetail');
    const { actions, className, titleAs } = properties;
    const standardTitle = parseEnum(ErrorNoticeTitle, properties.title ?? null);
    const title =
        standardTitle === null
            ? properties.title
            : t(`shared.notice.title.${standardTitle}`);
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
        </Alert>
    );
}

export function RulebookErrorNotice({ message }: { readonly message: string }) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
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
    readonly body: ErrorListBody | ErrorMessageBody;
    readonly label: string | undefined;
}) {
    const { writeError } = useText('propAccountDetail');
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
    return body.consequence === undefined
        ? writeError(body.message)
        : messageWithConsequence(writeError(body.message), body.consequence);
}
