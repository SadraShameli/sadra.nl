'use client';

import { AlertCircle, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { LoadNotice } from '~/components/LoadedContent';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { ConfirmDialog, ConfirmTone } from '~/components/ui/confirm-dialog';
import { Progress } from '~/components/ui/progress';
import { Spinner } from '~/components/ui/spinner';
import { Link } from '~/lib/i18n/navigation';
import { useErrorText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { useFailureText } from './useFailureText';
import { type NewestEntry } from './useNewestEntry';
import { type RunPosting } from './useRunPosting';

export enum PostingQuestion {
    Continue = 'continue',
    Post = 'post',
}

export function PostingReport({
    posting: { counts, error, messages, progress, run },
}: {
    readonly posting: RunPosting;
}) {
    const t = useTranslations('accounting.runs.push');
    const loads = useTranslations('accounting.labels.loads');
    const translateError = useErrorText();
    return (
        <>
            <LoadNotice noun={loads('postedBookings')} query={run} />
            {progress !== null && (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3 text-sm text-ink-muted tabular-nums">
                        <span>
                            {t('progress', {
                                current: progress.current,
                                total: progress.total,
                            })}
                        </span>
                        <span>
                            {t('counts', {
                                failed: counts.failed,
                                posted: counts.posted,
                                unconfirmed: counts.unconfirmed,
                            })}
                        </span>
                    </div>
                    <Progress
                        value={
                            (progress.current / Math.max(progress.total, 1)) *
                            100
                        }
                    />
                </div>
            )}
            {messages.map(({ level, message }, index) => (
                <StatusRow
                    key={index}
                    title={translateError(message)}
                    tone={
                        level === 'info' ? StatusTone.Neutral : StatusTone.Warn
                    }
                />
            ))}
            {error !== null && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
        </>
    );
}

export function PostRunButton({
    bookingCount,
    newestEntry: { isReading, isWithinBooks, read },
    posting: { canSend, counts, isCutOff, isSending, send },
    question: usualQuestion,
    targetLabel,
}: {
    readonly bookingCount: number;
    readonly newestEntry: NewestEntry;
    readonly posting: RunPosting;
    readonly question: PostingQuestion;
    readonly targetLabel: string;
}) {
    const t = useTranslations('accounting.runs.push');
    const left = bookingCount - counts.posted;
    const question = isCutOff ? PostingQuestion.Continue : usualQuestion;
    const handleSend = () => void send();
    const handleOpenChange = (isOpen: boolean) => {
        if (isOpen) read();
    };
    const button = (
        <Button disabled={!canSend}>
            {isSending ? <Spinner /> : <Send />}
            {question === PostingQuestion.Continue
                ? t('continuePosting')
                : t('postTo', { target: targetLabel })}
        </Button>
    );
    switch (question) {
        case PostingQuestion.Continue: {
            return (
                <ConfirmDialog
                    confirmLabel={t('continue')}
                    description={[
                        t('continueDescription', { target: targetLabel }),
                        ...(isWithinBooks ? [t('handWarning')] : []),
                    ].join(' ')}
                    isBlocked={isReading}
                    onConfirm={handleSend}
                    onOpenChange={handleOpenChange}
                    title={t('continueTitle')}
                    tone={ConfirmTone.Default}
                >
                    {button}
                </ConfirmDialog>
            );
        }
        case PostingQuestion.Post: {
            return (
                <ConfirmDialog
                    confirmLabel={t('postTo', { target: targetLabel })}
                    description={[
                        t('postDescription', { target: targetLabel }),
                        ...(isWithinBooks
                            ? [t('recognizedNote'), t('handWarning')]
                            : []),
                    ].join(' ')}
                    isBlocked={isReading}
                    onConfirm={handleSend}
                    onOpenChange={handleOpenChange}
                    title={t('postTitle', { count: left, target: targetLabel })}
                    tone={ConfirmTone.Default}
                >
                    {button}
                </ConfirmDialog>
            );
        }
    }
}

export function RunFailureAlert({
    run: { errorMessage, summary },
}: {
    readonly run: {
        readonly errorMessage: null | string;
        readonly summary: null | { readonly errorText?: string };
    };
}) {
    const t = useTranslations('accounting.runs.detail');
    const failureText = useFailureText();
    if (errorMessage === null) return null;
    return (
        <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>
                <p className="m-0">
                    {failureText(summary?.errorText ?? errorMessage)}
                </p>
                <Button asChild className="mt-1" size="sm" variant="outline">
                    <Link href={routes.accounting.connections}>
                        {t('checkConnection')}
                    </Link>
                </Button>
            </AlertDescription>
        </Alert>
    );
}
