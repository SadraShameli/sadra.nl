'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ReceiptText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { toast } from 'sonner';

import type { Booking, LedgerReference } from '~/lib/accounting/core/types';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { LoadNotice } from '~/components/LoadedContent';
import { PageHeader } from '~/components/PageHeader';
import { SampledSentence, SampledText } from '~/components/SampledText';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { type RunStatus } from '~/lib/accounting/runs/types';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { BookingsTable } from './BookingsTable';
import { RunFigures } from './RunFigures';
import { PostingQuestion, PostingReport, PostRunButton } from './RunPosting';
import { RunStatusBadge } from './RunStatusBadge';
import { useBookingEdits } from './useBookingEdits';
import { useFailureText } from './useFailureText';
import { type PostingCounts, useRunPosting } from './useRunPosting';

type RunDetailData = RouterOutputs['accounting']['runs']['get'];

const PUSHABLE_STATUSES: ReadonlySet<RunStatus> = new Set([
    'failed',
    'partial',
    'planned',
]);

const NO_BOOKINGS: Booking[] = [];

const NO_BREAK_SPACE = '\u{A0}';

const STEADY_TITLE_CLASS =
    'md:**:data-[slot=card-header]:[&>div:first-child]:flex md:**:data-[slot=card-header]:[&>div:first-child]:min-h-9 md:**:data-[slot=card-header]:[&>div:first-child]:items-center';

export function RunDetail({ initial }: { initial: RunDetailData | undefined }) {
    const { format, t } = useText('accounting.runs.detail');
    const pushText = useTranslations('accounting.runs.push');
    const label = useTranslations('accounting.labels');
    const loads = useTranslations('accounting.labels.loads');
    const navigation = useTranslations('navigation');
    const failureText = useFailureText();
    const formatDateTime = useDisplayDateTime();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const runQ = useQuery(
        api.accounting.runs.get.queryOptions(
            { id: initial?.id ?? '' },
            { enabled: initial !== undefined, initialData: initial },
        ),
    );
    const run = runQ.data;

    const { bookings, editBooking } = useBookingEdits(
        run?.bookings ?? NO_BOOKINGS,
        run?.id ?? null,
    );

    const credentialsQ = useQuery(
        api.accounting.credentials.list.queryOptions(),
    );
    const accountingCredential = credentialsQ.data?.find(
        (c) => c.id === run?.accountingCredentialId,
    );
    const accountingCredentialId = accountingCredential?.id ?? '';
    const targetLabel =
        accountingCredential?.label ?? label('accountingBackend');
    const isPostable =
        run !== undefined &&
        accountingCredentialId.length > 0 &&
        bookings.length > 0 &&
        (run.isInterrupted || PUSHABLE_STATUSES.has(run.status));

    const ledgersQ = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId: accountingCredentialId },
            { enabled: !!accountingCredentialId },
        ),
    );
    const rulesQ = useQuery(
        api.accounting.rules.list.queryOptions(
            { credentialId: accountingCredentialId },
            { enabled: !!accountingCredentialId },
        ),
    );
    const ledgerOptions = useMemo<LedgerReference[]>(
        () =>
            (ledgersQ.data ?? []).map((l) => ({
                id: l.externalId,
                label: `${l.code} ${l.description}`,
            })),
        [ledgersQ.data],
    );

    const handlePosted = async ({ failed, posted }: PostingCounts) => {
        await queryClient.invalidateQueries(
            api.accounting.runs.get.queryFilter({ id: run?.id }),
        );
        if (failed > 0) toast.warning(pushText('partly', { failed, posted }));
        else if (posted > 0) toast.success(pushText('done', { posted }));
    };
    const posting = useRunPosting({
        accountingCredentialId,
        bookings,
        onCompleted: (sent) => void handlePosted(sent),
        runId: run?.id ?? null,
    });

    const created = run === undefined ? '' : formatDateTime(run.createdAt);
    const since =
        run === undefined
            ? ''
            : format.date(run.startDate).split(' ').join(NO_BREAK_SPACE);

    return (
        <>
            {run !== undefined && <PageCrumb name={created} />}
            <PageHeader
                backLink={{
                    href: routes.accounting.runs,
                    label: navigation('accounting.runs'),
                }}
                lead={
                    run === undefined || credentialsQ.isPending ? (
                        <SampledSentence
                            write={(sampled) =>
                                t('lead', {
                                    since: sampled('1 Dec 2026'),
                                    target: sampled('Sample administration'),
                                })
                            }
                        />
                    ) : (
                        t('lead', { since, target: targetLabel })
                    )
                }
                meta={
                    run === undefined ? (
                        <Badge className="h-5.5">
                            <SkeletonText className="w-12" />
                        </Badge>
                    ) : (
                        <RunStatusBadge
                            isInterrupted={run.isInterrupted}
                            status={run.status}
                        />
                    )
                }
                title={
                    run === undefined ? (
                        <SampledText>23 Dec 2026, 16:24</SampledText>
                    ) : (
                        created
                    )
                }
            />
            <div className="flex flex-col gap-6">
                <LoadNotice noun={loads('run')} query={runQ} />
                <LoadNotice noun={loads('connections')} query={credentialsQ} />
                <LoadNotice noun={loads('rules')} query={rulesQ} />

                {run?.isInterrupted && (
                    <StatusRow
                        detail={t('interruptedDetail')}
                        title={t('interruptedTitle')}
                        tone={StatusTone.Warn}
                    />
                )}

                {run && !run.isInterrupted && run.errorMessage && (
                    <Alert variant="destructive">
                        <AlertCircle className="size-4" />
                        <AlertDescription>
                            <p className="m-0">
                                {failureText(
                                    run.summary?.errorText ?? run.errorMessage,
                                )}
                            </p>
                            <Button
                                asChild
                                className="mt-1"
                                size="sm"
                                variant="outline"
                            >
                                <Link href={routes.accounting.connections}>
                                    {t('checkConnection')}
                                </Link>
                            </Button>
                        </AlertDescription>
                    </Alert>
                )}

                <RunFigures
                    bookings={bookings}
                    findings={
                        run?.summary == null
                            ? null
                            : {
                                  skipped:
                                      run.summary.skippedCurrency +
                                      run.summary.skippedNoBank,
                                  unknownNames: run.summary.unknownsCount,
                              }
                    }
                />

                {run !== undefined && bookings.length === 0 ? (
                    <EmptyStatePanel icon={ReceiptText} title={t('empty')} />
                ) : (
                    <ToolPanel
                        actions={
                            isPostable ? (
                                <PostRunButton
                                    bookingCount={bookings.length}
                                    posting={posting}
                                    question={
                                        run.isInterrupted
                                            ? PostingQuestion.Continue
                                            : PostingQuestion.Post
                                    }
                                    targetLabel={targetLabel}
                                />
                            ) : undefined
                        }
                        className={STEADY_TITLE_CLASS}
                        description={
                            run === undefined ? (
                                <SampledText>
                                    {pushText('allPosted', { count: 10 })}
                                </SampledText>
                            ) : (
                                postedText({
                                    counts: posting.counts,
                                    isInterrupted: run.isInterrupted,
                                    isPosting:
                                        posting.isSending ||
                                        (run.status === 'posting' &&
                                            !run.isInterrupted),
                                    t: pushText,
                                    total: bookings.length,
                                })
                            )
                        }
                        title={t('bookings')}
                    >
                        <PostingReport posting={posting} />
                        <BookingsTable
                            bookingLocks={run?.bookingLocks}
                            bookings={bookings}
                            credentialId={accountingCredentialId}
                            ledgerOptions={ledgerOptions}
                            onEdit={(txnId, patch) =>
                                void editBooking(txnId, patch)
                            }
                            postings={posting.byTxnId}
                            rules={rulesQ.data ?? []}
                        />
                    </ToolPanel>
                )}
            </div>
        </>
    );
}

function postedText({
    counts: { failed, posted },
    isInterrupted,
    isPosting,
    t,
    total,
}: {
    readonly counts: PostingCounts;
    readonly isInterrupted: boolean;
    readonly isPosting: boolean;
    readonly t: ReturnType<typeof useTranslations<'accounting.runs.push'>>;
    readonly total: number;
}): string {
    const left = total - posted;
    if (left === 0) return t('allPosted', { count: total });
    if (isPosting) return t('postingNow', { posted, total });
    if (isInterrupted) return t('unconfirmed', { left, posted });
    return posted === 0 && failed === 0
        ? t('nonePosted', { count: total })
        : t('somePosted', { failed, left, posted });
}
