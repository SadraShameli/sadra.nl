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
import { useErrorText } from '~/lib/i18n/useText';

import { type RunPosting } from './useRunPosting';

export enum PostingQuestion {
    Continue = 'continue',
    None = 'none',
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
    posting: { canSend, counts, isSending, send },
    question,
    targetLabel,
}: {
    readonly bookingCount: number;
    readonly posting: RunPosting;
    readonly question: PostingQuestion;
    readonly targetLabel: string;
}) {
    const t = useTranslations('accounting.runs.push');
    const left = bookingCount - counts.posted;
    const handleSend = () => void send();
    const button = (
        <Button
            disabled={!canSend}
            onClick={question === PostingQuestion.None ? handleSend : undefined}
        >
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
                    description={t('continueDescription', {
                        target: targetLabel,
                    })}
                    onConfirm={handleSend}
                    title={t('continueTitle')}
                    tone={ConfirmTone.Default}
                >
                    {button}
                </ConfirmDialog>
            );
        }
        case PostingQuestion.None: {
            return button;
        }
        case PostingQuestion.Post: {
            return (
                <ConfirmDialog
                    confirmLabel={t('postTo', { target: targetLabel })}
                    description={t('postDescription', { target: targetLabel })}
                    onConfirm={handleSend}
                    title={t('postTitle', { count: left, target: targetLabel })}
                    tone={ConfirmTone.Default}
                >
                    {button}
                </ConfirmDialog>
            );
        }
    }
}
