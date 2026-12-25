import 'server-only';

import '~/lib/accounting/providers/index';
import type {
    DecryptedCredential,
    FileInput,
    ImportEvent,
    PlanInput,
    PushInput,
} from '~/lib/accounting/runner-types';
import type { AccountingRun } from '~/lib/accounting/runs/repo';
import type {
    RunFailure,
    RunOutcome,
    RunSummary,
} from '~/lib/accounting/runs/types';

import { BookingPoster } from '~/lib/accounting/BookingPoster';
import {
    BookingAggregator,
    requiredCurrencies,
    requiredDateRange,
} from '~/lib/accounting/core/aggregator';
import { mapWithConcurrency } from '~/lib/accounting/core/concurrency';
import { CrossSourceDeduplicator } from '~/lib/accounting/core/CrossSourceDeduplicator';
import { IsoDate } from '~/lib/accounting/core/date';
import { type ExternalId, type RunId, UserId } from '~/lib/accounting/core/ids';
import { loggedReasonOf } from '~/lib/accounting/core/loggedReasonOf';
import { CurrencyConverter, Eur } from '~/lib/accounting/core/money';
import { RetryPolicy } from '~/lib/accounting/core/retry-policy';
import {
    type ConversionResult,
    type ISODate,
    type RawTransaction,
} from '~/lib/accounting/core/types';
import { CredentialRegistry } from '~/lib/accounting/credentials/index';
import { ExistingMutationGuard } from '~/lib/accounting/providers/ExistingMutationGuard';
import {
    ProviderRegistry,
    type ProviderSession,
} from '~/lib/accounting/providers/provider';
import { EcbRateProvider } from '~/lib/accounting/rates/ecb';
import { failureOf } from '~/lib/accounting/runs/failureOf';
import { PostingLease } from '~/lib/accounting/runs/PostingLease';
import { accountingRunRepo } from '~/lib/accounting/runs/repo';
import '~/lib/accounting/sources/index';
import { SourceRegistry } from '~/lib/accounting/sources/source';
import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import { captureError } from '~/lib/observability/logger';

interface PostResult {
    readonly isRecorded: boolean;
    readonly outcome: RunOutcome;
    readonly txnId: string;
}

export type {
    DecryptedCredential,
    ImportEvent,
    PlanInput,
    PushInput,
} from '~/lib/accounting/runner-types';

const BOOKINGS_AT_ONCE = 4;

const todayIso = (): ISODate => IsoDate.today();

export async function* runPlan(input: PlanInput): AsyncIterable<ImportEvent> {
    const sourcesStart = Date.now();
    yield { kind: 'stage', stage: 'sources', status: 'started' };
    const all: RawTransaction[] = [];
    const unavailableSources = input.unavailableSources ?? [];
    const failedSourceIds = unavailableSources.map(
        ({ credentialId }) => credentialId,
    );
    for (const { message } of unavailableSources) {
        yield { kind: 'log', level: 'error', message };
    }

    const fetches = await Promise.all(
        input.apiCredentials.map((credential) =>
            fetchFromApiCredential(
                credential,
                input.startDate,
                input.fetchImpl,
            ),
        ),
    );
    for (const [index, { events, txns }] of fetches.entries()) {
        for (const event of events) yield event;
        const credentialId = input.apiCredentials[index]?.id;
        if (credentialId !== undefined && events.some(isErrorLog)) {
            failedSourceIds.push(credentialId);
        }
        all.push(...txns);
    }

    for (const fileInput of input.fileInputs) {
        const { events, txns } = parseFromFileInput(fileInput);
        for (const event of events) yield event;
        if (events.some(isErrorLog)) {
            failedSourceIds.push(fileInput.credential.id);
        }
        all.push(...txns);
    }

    const { dropped, kept } = new CrossSourceDeduplicator((id) =>
        SourceRegistry.instance.authorityOf(id),
    ).dedupe(all);
    for (const { dropped: tx, keptBy } of dropped) {
        yield {
            kind: 'log',
            level: 'warn',
            message: errorText('accounting.runLog.duplicatePayoutSkipped', {
                amount: String(tx.sourceAmount),
                currency: tx.sourceCurrency,
                date: tx.date,
                keptDate: keptBy.date,
                keptSource: keptBy.sourceId,
                merchant: tx.merchant,
                source: tx.sourceId,
            }),
        };
    }
    all.splice(0, all.length, ...kept);

    yield {
        durationMs: Date.now() - sourcesStart,
        kind: 'stage',
        message:
            dropped.length > 0
                ? errorText('accounting.runLog.transactionsDeduplicated', {
                      duplicates: dropped.length,
                      total: String(all.length),
                  })
                : errorText('accounting.runLog.transactionsCollected', {
                      total: String(all.length),
                  }),
        stage: 'sources',
        status: 'finished',
    };

    if (all.length === 0) {
        const result = emptyResult();
        yield {
            kind: 'log',
            level: 'warn',
            message: errorText('accounting.runLog.noTransactions'),
        };
        yield await persistRun(input, result, failedSourceIds);
        yield { kind: 'preview', result };
        yield { kind: 'done' };
        return;
    }

    const startDate = IsoDate.parse(input.startDate);
    const datesForFx = requiredDateRange(all, startDate, input.ruleSet);
    const range = IsoDate.range(datesForFx);
    const rates = new EcbRateProvider({ fetchImpl: input.fetchImpl });
    const fxCurrencies = requiredCurrencies(all, startDate, input.ruleSet);
    if (range && fxCurrencies.length > 0) {
        const fxStart = Date.now();
        yield {
            kind: 'stage',
            message: errorText('accounting.runLog.ratesFetchStarted', {
                currencies: fxCurrencies.join(', '),
                end: range.end,
                start: range.start,
            }),
            stage: 'fetch-fx',
            status: 'started',
        };
        try {
            await Promise.all(
                fxCurrencies.map((currency) =>
                    RetryPolicy.default.execute(() =>
                        rates.ensureCurrencyRange(currency, range),
                    ),
                ),
            );
            yield {
                durationMs: Date.now() - fxStart,
                kind: 'stage',
                stage: 'fetch-fx',
                status: 'finished',
            };
        } catch (error) {
            yield {
                kind: 'log',
                level: 'error',
                message: errorText('accounting.runLog.ratesFetchFailed', {
                    reason: loggedReasonOf(error, 'rates'),
                }),
            };
            yield { kind: 'done' };
            return;
        }
    } else if (!range) {
        yield {
            kind: 'log',
            level: 'info',
            message: errorText('accounting.runLog.fxSkipped'),
        };
    }
    const buildStart = Date.now();
    yield { kind: 'stage', stage: 'build', status: 'started' };
    const bankByCurrency = new Map(
        input.bankAccounts.map((b) => [b.currency, b.ledger]),
    );
    const aggregator = new BookingAggregator(
        input.ruleSet,
        new CurrencyConverter(rates),
        bankByCurrency,
        startDate,
    );
    for (const tx of all) aggregator.ingest(tx);
    const result = aggregator.result();
    if (result.missingBankCurrencies.length > 0) {
        yield {
            kind: 'log',
            level: 'warn',
            message: errorText('accounting.runLog.bankAccountsMissing', {
                currencies: result.missingBankCurrencies.join(', '),
                skipped: result.skippedNoBank,
            }),
        };
    }
    yield {
        durationMs: Date.now() - buildStart,
        kind: 'stage',
        message: errorText('accounting.runLog.bookingsBuilt', {
            bookings: result.bookings.length,
            skipped: String(result.skippedCurrency),
            unknowns: result.unknowns.length,
        }),
        stage: 'build',
        status: 'finished',
    };
    yield await persistRun(input, result, failedSourceIds);
    yield { kind: 'preview', result };
    yield { kind: 'done' };
}

export async function* runPush(input: PushInput): AsyncIterable<ImportEvent> {
    const userId = UserId(input.userId);
    const run = await accountingRunRepo.get(input.runId, userId);
    if (!run) {
        yield {
            kind: 'log',
            level: 'error',
            message: errorText('accounting.runLog.runNotFound'),
        };
        yield { kind: 'done' };
        return;
    }

    if (run.accountingCredentialId !== input.accountingCredential.id) {
        yield {
            kind: 'log',
            level: 'error',
            message: errorText('accounting.runLog.otherConnection'),
        };
        yield { kind: 'done' };
        return;
    }

    if (run.status !== 'posting' && unpostedBookings(run).length === 0) {
        yield {
            kind: 'log',
            level: 'warn',
            message: errorText('accounting.runLog.nothingToPost'),
        };
        yield { kind: 'done' };
        return;
    }

    const descriptor = CredentialRegistry.instance.get(
        input.accountingCredential.kind,
    );
    if (!descriptor?.accountingProviderId) {
        yield {
            kind: 'log',
            level: 'error',
            message: errorText('accounting.runLog.credentialWithoutProvider', {
                credentialKind: input.accountingCredential.kind,
            }),
        };
        yield { kind: 'done' };
        return;
    }
    const provider = ProviderRegistry.instance().get(
        descriptor.accountingProviderId,
    );
    if (!provider) {
        yield {
            kind: 'log',
            level: 'error',
            message: errorText('accounting.runLog.providerNotRegistered', {
                provider: descriptor.accountingProviderId,
            }),
        };
        yield { kind: 'done' };
        return;
    }

    const lease = new PostingLease();
    const claimed = await accountingRunRepo.claimForPosting(
        input.runId,
        userId,
    );
    if (!claimed) {
        yield {
            kind: 'log',
            level: 'error',
            message: errorText('accounting.runLog.alreadyPosting'),
        };
        yield { kind: 'done' };
        return;
    }
    const bookingsToPost = unpostedBookings(claimed);
    if (bookingsToPost.length === 0) {
        await accountingRunRepo.finishPosting(input.runId, userId, {});
        yield {
            kind: 'log',
            level: 'info',
            message: errorText('accounting.runLog.allPosted'),
        };
        yield { kind: 'done' };
        return;
    }

    const postStart = Date.now();
    yield {
        kind: 'stage',
        message: errorText('accounting.runLog.postingStarted', {
            count: bookingsToPost.length,
            label: descriptor.label,
        }),
        stage: 'post',
        status: 'started',
    };

    let session: ProviderSession;
    try {
        session = await provider.openSession({
            meta: input.accountingCredential.meta,
            secret: input.accountingCredential.secret,
        });
    } catch (error) {
        const message = errorText('accounting.runLog.connectFailed', {
            label: descriptor.label,
            reason: loggedReasonOf(error, 'connect', { runId: input.runId }),
        });
        await didFinishRun(lease, input.runId, userId, [], failureOf(message));
        yield { kind: 'log', level: 'error', message };
        yield { kind: 'done' };
        return;
    }
    try {
        const poster = new BookingPoster(
            session,
            new ExistingMutationGuard(
                session,
                claimed.bookings,
                postedExternalIds(claimed),
            ),
            lease,
            claimed.outcomes,
            descriptor.label,
        );
        const attempts = await mapWithConcurrency(
            bookingsToPost,
            BOOKINGS_AT_ONCE,
            async (booking): Promise<null | PostResult> => {
                const outcome = await poster.post(booking);
                if (outcome === null) return null;
                const isRecorded = await didRecordOutcome(
                    input.runId,
                    userId,
                    booking.txnId,
                    outcome,
                );
                return { isRecorded, outcome, txnId: booking.txnId };
            },
        );
        const results = attempts.filter((result) => result !== null);
        const waiting = attempts.length - results.length;
        const pause =
            waiting === 0
                ? null
                : errorText('accounting.runLog.notSentYet', {
                      count: waiting,
                      reason: errorTextList(
                          [
                              poster.pausedBecause ??
                                  errorText('accounting.runLog.runStopped'),
                          ],
                          '',
                      ),
                  });
        const isFinished = await didFinishRun(
            lease,
            input.runId,
            userId,
            results,
            pause === null ? null : failureOf(pause),
        );
        for (const [index, result] of results.entries()) {
            yield postEvent(result, descriptor.label, isFinished);
            yield {
                current: index + 1,
                kind: 'progress',
                stage: 'post',
                total: bookingsToPost.length,
            };
        }
        if (pause !== null) {
            yield { kind: 'log', level: 'warn', message: pause };
        }
        yield {
            durationMs: Date.now() - postStart,
            kind: 'stage',
            stage: 'post',
            status: 'finished',
        };
        yield { kind: 'done' };
    } finally {
        try {
            await session.close();
        } catch {}
    }
}

async function didFinishRun(
    lease: PostingLease,
    runId: RunId,
    userId: UserId,
    results: readonly PostResult[],
    failure: null | RunFailure,
): Promise<boolean> {
    if (lease.isExpired) return false;
    try {
        await RetryPolicy.default.execute(() =>
            accountingRunRepo.finishPosting(
                runId,
                userId,
                Object.fromEntries(
                    results.map(({ outcome, txnId }) => [txnId, outcome]),
                ),
                failure,
            ),
        );
        return true;
    } catch (error) {
        captureError(error, { fields: { runId }, tag: 'accounting.finish' });
        return false;
    }
}

async function didRecordOutcome(
    runId: RunId,
    userId: UserId,
    txnId: string,
    outcome: RunOutcome,
): Promise<boolean> {
    try {
        await RetryPolicy.default.execute(() =>
            accountingRunRepo.recordOutcome(runId, userId, txnId, outcome),
        );
        return true;
    } catch (error) {
        captureError(error, {
            fields: { externalId: outcome.externalId, runId, txnId },
            tag: 'accounting.outcome',
        });
        return false;
    }
}

function emptyResult(): ConversionResult {
    return {
        bookings: [],
        matches: [],
        missingBankCurrencies: [],
        skippedCurrency: 0,
        skippedNoBank: 0,
        unknowns: [],
    };
}

async function fetchFromApiCredential(
    credential: DecryptedCredential,
    startDate: ISODate,
    fetchImpl?: typeof fetch,
): Promise<{ events: ImportEvent[]; txns: RawTransaction[] }> {
    const events: ImportEvent[] = [];
    const descriptor = CredentialRegistry.instance.get(credential.kind);
    const source = descriptor?.transactionSourceId
        ? SourceRegistry.instance.get(descriptor.transactionSourceId)
        : SourceRegistry.instance.findByCredentialKind(credential.kind);
    if (source?.kind !== 'api') {
        events.push({
            kind: 'log',
            level: 'warn',
            message: errorText('accounting.runLog.apiSourceMissing', {
                credentialKind: credential.kind,
            }),
        });
        return { events, txns: [] };
    }
    const label = descriptor?.label ?? credential.kind;
    events.push({
        kind: 'log',
        level: 'info',
        message: errorText('accounting.runLog.apiFetchStarted', { label }),
    });
    try {
        const txns = await source.fetch({
            fetchImpl,
            from: startDate,
            meta: credential.meta,
            secret: credential.secret,
            to: todayIso(),
        });
        events.push({
            kind: 'log',
            level: 'info',
            message: errorText('accounting.runLog.apiReturned', {
                count: txns.length,
                label,
            }),
        });
        return { events, txns };
    } catch (error) {
        events.push({
            kind: 'log',
            level: 'error',
            message: errorText('accounting.runLog.apiFetchFailed', {
                label,
                reason: loggedReasonOf(error, 'fetch', { label }),
            }),
        });
        return { events, txns: [] };
    }
}

function isErrorLog(event: ImportEvent): boolean {
    return event.kind === 'log' && event.level === 'error';
}

function parseFromFileInput(fileInput: FileInput): {
    events: ImportEvent[];
    txns: RawTransaction[];
} {
    const events: ImportEvent[] = [];
    const descriptor = CredentialRegistry.instance.get(
        fileInput.credential.kind,
    );
    const source = descriptor?.transactionSourceId
        ? SourceRegistry.instance.get(descriptor.transactionSourceId)
        : SourceRegistry.instance.findByCredentialKind(
              fileInput.credential.kind,
          );
    if (source?.kind !== 'file') {
        events.push({
            kind: 'log',
            level: 'warn',
            message: errorText('accounting.runLog.fileSourceMissing', {
                credentialKind: fileInput.credential.kind,
            }),
        });
        return { events, txns: [] };
    }
    const label = descriptor?.label ?? fileInput.credential.kind;
    try {
        const txns = source.parse(fileInput.content, {
            payer: fileInput.payer,
        });
        events.push({
            kind: 'log',
            level: 'info',
            message: errorText('accounting.runLog.fileParsed', {
                count: txns.length,
                label,
            }),
        });
        return { events, txns };
    } catch (error) {
        events.push({
            kind: 'log',
            level: 'error',
            message: errorText('accounting.runLog.fileParseFailed', {
                label,
                reason: loggedReasonOf(error, 'file', { label }),
            }),
        });
        return { events, txns: [] };
    }
}

async function persistRun(
    input: PlanInput,
    result: ConversionResult,
    failedSourceIds: readonly string[],
): Promise<{ kind: 'run'; runId: RunId }> {
    const runId = await accountingRunRepo.create({
        accountingCredentialId: input.accountingCredentialId,
        apiCredentialIds: input.apiCredentials.map((c) => c.id),
        bookings: result.bookings,
        startDate: input.startDate,
        summary: toRunSummary(result, failedSourceIds, input.sourceIds),
        userId: input.userId,
    });
    return { kind: 'run', runId };
}

function postedExternalIds(run: AccountingRun): Set<string> {
    return new Set(
        Object.values(run.outcomes)
            .map((outcome) => outcome.externalId)
            .filter((id): id is ExternalId => id !== undefined),
    );
}

function postEvent(
    { isRecorded, outcome, txnId }: PostResult,
    label: string,
    isFinished: boolean,
): ImportEvent {
    if (!isRecorded && !isFinished && outcome.status === 'posted') {
        return {
            error: errorText('accounting.runLog.notRecorded', {
                externalId: outcome.externalId ?? '',
                label,
            }),
            kind: 'failed',
            mayBePosted: true,
            txnId,
        };
    }
    return outcome.externalId === undefined
        ? {
              error: outcome.errorText ?? outcome.error ?? '',
              kind: 'failed',
              ...(outcome.mayBePosted && { mayBePosted: true }),
              txnId,
          }
        : { externalId: outcome.externalId, kind: 'posted', txnId };
}

function toRunSummary(
    result: ConversionResult,
    failedSourceIds: readonly string[],
    sourceIds: readonly string[],
): RunSummary {
    const total = result.bookings.reduce(
        (sum, b) => Eur.add(sum, Eur.fromNumber(b.amountEur)),
        Eur.zero(),
    );
    return {
        bookingsCount: result.bookings.length,
        failedSourceIds: [...failedSourceIds],
        missingBankCurrencies: result.missingBankCurrencies,
        skippedCurrency: result.skippedCurrency,
        skippedNoBank: result.skippedNoBank,
        sourceIds: [...sourceIds],
        totalEur: Eur.toNumber(total),
        unknownsCount: result.unknowns.length,
    };
}

function unpostedBookings(run: AccountingRun): AccountingRun['bookings'] {
    return run.bookings.filter(
        (booking) => run.outcomes[booking.txnId]?.status !== 'posted',
    );
}
