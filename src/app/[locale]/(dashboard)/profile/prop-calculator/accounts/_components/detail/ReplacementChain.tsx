'use client';

import { useMemo } from 'react';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    type RebuyLagLine,
    RebuyLagLineKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/measuredRebuyLag';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { periodTerminated } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs } from '~/trpc/react';

import { DetailSection, type ListQuery, ListQueryStatus } from './DetailParts';

enum LagLineKind {
    Failed = 'failed',
    Measured = 'measured',
}

interface LagLine {
    readonly kind: LagLineKind;
    readonly text: string;
}

type ListedAccount = RouterOutputs['propAccounts']['account']['list'][number];

interface ReplaceableAccount {
    readonly id: string;
    readonly replacesAccountId: null | string;
}

interface ReplacementView {
    readonly lag: LagLine | null;
    readonly replacedBy: readonly ListedAccount[];
    readonly replaces: ListedAccount | null;
}

export function ReplacementChain({
    account,
    accountsQuery,
    eventsQuery,
    rebuyLag,
}: {
    readonly account: ReplaceableAccount;
    readonly accountsQuery: ListQuery<ListedAccount>;
    readonly eventsQuery: ListQuery<unknown>;
    readonly rebuyLag: null | RebuyLagLine;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const accounts = accountsQuery.data;
    const events = eventsQuery.data;
    const view = useMemo<null | ReplacementView>(
        () =>
            accounts === undefined || events === undefined
                ? null
                : {
                      lag: lagLineOf(text, rebuyLag),
                      replacedBy: accounts.filter(
                          (candidate) =>
                              candidate.replacesAccountId === account.id,
                      ),
                      replaces:
                          accounts.find(
                              (candidate) =>
                                  candidate.id === account.replacesAccountId,
                          ) ?? null,
                  },
        [account, accounts, events, rebuyLag, text],
    );
    const isEmpty =
        view === null
            ? accountsQuery.error === null && eventsQuery.error === null
            : account.replacesAccountId === null &&
              view.replacedBy.length === 0 &&
              view.lag === null;
    if (isEmpty) return null;
    return (
        <DetailSection id="replacement" title={t('state.section.replacement')}>
            <ListQueryStatus query={accountsQuery} subject="accounts" />
            <ListQueryStatus query={eventsQuery} subject="account events" />
            {view !== null && (
                <div className="flex flex-col gap-2 text-sm">
                    {view.replaces === null ? (
                        account.replacesAccountId !== null && (
                            <p className="text-muted-foreground">
                                {t('state.replacement.missing')}
                            </p>
                        )
                    ) : (
                        <p>
                            <ReplacedAccount account={view.replaces} />
                        </p>
                    )}
                    {view.replacedBy.length > 0 && (
                        <p>
                            {t.rich('state.replacement.replacedBy', {
                                accounts: () =>
                                    view.replacedBy.map(
                                        (replacement, index) => (
                                            <span key={replacement.id}>
                                                {index > 0 && ', '}
                                                <Link
                                                    className="font-medium underline underline-offset-4"
                                                    href={routes.propCalculator.accounts.detail(
                                                        replacement.id,
                                                    )}
                                                >
                                                    {replacement.label}
                                                </Link>
                                            </span>
                                        ),
                                    ),
                            })}
                        </p>
                    )}
                    {view.lag !== null &&
                        (view.lag.kind === LagLineKind.Failed ? (
                            <QueryErrorNotice message={view.lag.text} />
                        ) : (
                            <p className="text-muted-foreground">
                                {view.lag.text}
                            </p>
                        ))}
                </div>
            )}
        </DetailSection>
    );
}

function lagLineOf(
    { format, t, writeError }: AccountDetailText,
    line: null | RebuyLagLine,
): LagLine | null {
    if (line === null) return null;
    return line.kind === RebuyLagLineKind.Failed
        ? {
              kind: LagLineKind.Failed,
              text: t('state.replacement.rebuyLagFailed', {
                  reason: periodTerminated(writeError(line.message)),
              }),
          }
        : {
              kind: LagLineKind.Measured,
              text: t('state.replacement.measuredLag', {
                  days: format.number(line.value.days, 1),
                  n: String(line.value.samples),
              }),
          };
}

function ReplacedAccount({ account }: { readonly account: ListedAccount }) {
    const { t } = useText('propAccountDetail');
    return t.rich('state.replacement.replaces', {
        account: (chunks) => (
            <Link
                className="font-medium underline underline-offset-4"
                href={routes.propCalculator.accounts.detail(account.id)}
            >
                {chunks}
            </Link>
        ),
        name: account.label,
    });
}
