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

import {
    BookingAggregator,
    requiredCurrencies,
    requiredDateRange,
} from '~/lib/accounting/core/aggregator';
import { CrossSourceDeduplicator } from '~/lib/accounting/core/CrossSourceDeduplicator';
import { IsoDate } from '~/lib/accounting/core/date';
import {
    englishErrorText,
    explanationOf,
} from '~/lib/accounting/core/ExplainedError';
import { type ExternalId, type RunId, UserId } from '~/lib/accounting/core/ids';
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
import { accountingRunRepo } from '~/lib/accounting/runs/repo';
import '~/lib/accounting/sources/index';
import { SourceRegistry } from '~/lib/accounting/sources/source';
import {
    errorText,
    type ErrorTextList,
    errorTextList,
} from '~/lib/i18n/ErrorText';

export type {
    DecryptedCredential,
    ImportEvent,
    PlanInput,
    PushInput,
} from '~/lib/accounting/runner-types';

const todayIso = (): ISODate => IsoDate.today();

export async function* runPlan(input: PlanInput): AsyncIterable<ImportEvent> {
    const sourcesStart = Date.now();
    yield { kind: 'stage', stage: 'sources', status: 'started' };
    const all: RawTransaction[] = [];

    const fetches = await Promise.all(
        input.apiCredentials.map((credential) =>
            fetchFromApiCredential(
                credential,
                input.startDate,
                input.fetchImpl,
            ),
        ),
    );
    for (const { events, txns } of fetches) {
        for (const event of events) yield event;
        all.push(...txns);
    }

    for (const fileInput of input.fileInputs) {
        const { events, txns } = parseFromFileInput(fileInput);
        for (const event of events) yield event;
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
        yield await persistRun(input, result);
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
                    reason: reasonOf(error),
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
    yield await persistRun(input, result);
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
            message: errorText('accounting.runLog.runNotFound', {
                runId: input.runId,
            }),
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

    if (unpostedBookings(run).length === 0) {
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
            reason: reasonOf(error),
        });
        await accountingRunRepo.setStatus(
            input.runId,
            userId,
            'failed',
            failureOf(message),
        );
        yield {
            kind: 'log',
            level: 'error',
            message,
        };
        yield { kind: 'done' };
        return;
    }
    try {
        let guard: ExistingMutationGuard;
        try {
            guard = await ExistingMutationGuard.load(
                session,
                bookingsToPost,
                postedExternalIds(claimed),
            );
        } catch (error) {
            const message = errorText(
                'accounting.runLog.duplicateCheckFailed',
                {
                    label: descriptor.label,
                    reason: reasonOf(error),
                },
            );
            await accountingRunRepo.setStatus(
                input.runId,
                userId,
                'planned',
                failureOf(message),
            );
            yield { kind: 'log', level: 'error', message };
            yield { kind: 'done' };
            return;
        }
        const outcomes = await Promise.all(
            bookingsToPost.map(async (booking) => {
                const duplicate = guard.findDuplicate(booking);
                if (duplicate !== undefined) {
                    const message = errorText(
                        'accounting.runLog.possibleDuplicate',
                        {
                            date: duplicate.date,
                            externalId: duplicate.externalId,
                            label: descriptor.label,
                        },
                    );
                    await accountingRunRepo.recordOutcome(
                        input.runId,
                        userId,
                        booking.txnId,
                        { ...failureOf(message), status: 'failed' },
                    );
                    return {
                        error: message,
                        kind: 'failed' as const,
                        txnId: booking.txnId,
                    };
                }
                try {
                    const result = await RetryPolicy.default.execute(() =>
                        session.postBooking(booking),
                    );
                    const outcome: RunOutcome = {
                        externalId: result.externalId,
                        status: 'posted',
                    };
                    await accountingRunRepo.recordOutcome(
                        input.runId,
                        userId,
                        booking.txnId,
                        outcome,
                    );
                    return {
                        externalId: result.externalId,
                        kind: 'posted' as const,
                        txnId: booking.txnId,
                    };
                } catch (error) {
                    const message = explanationOf(error);
                    await accountingRunRepo.recordOutcome(
                        input.runId,
                        userId,
                        booking.txnId,
                        { ...failureOf(message), status: 'failed' },
                    );
                    return {
                        error: message,
                        kind: 'failed' as const,
                        txnId: booking.txnId,
                    };
                }
            }),
        );
        let done = 0;
        for (const outcome of outcomes) {
            yield outcome;
            done += 1;
            yield {
                current: done,
                kind: 'progress',
                stage: 'post',
                total: bookingsToPost.length,
            };
        }
    } finally {
        try {
            await session.close();
        } catch {}
    }

    const finalRun = await accountingRunRepo.get(input.runId, userId);
    if (finalRun) {
        const isAllPosted = finalRun.bookings.every(
            (b) => finalRun.outcomes[b.txnId]?.status === 'posted',
        );
        const isAnyPosted = finalRun.bookings.some(
            (b) => finalRun.outcomes[b.txnId]?.status === 'posted',
        );
        await accountingRunRepo.setStatus(
            input.runId,
            userId,
            isAllPosted ? 'posted' : isAnyPosted ? 'partial' : 'failed',
        );
    }

    yield {
        durationMs: Date.now() - postStart,
        kind: 'stage',
        stage: 'post',
        status: 'finished',
    };
    yield { kind: 'done' };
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

function failureOf(message: string): RunFailure {
    const error = englishErrorText(message);
    return error === message ? { error } : { error, errorText: message };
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
                reason: reasonOf(error),
            }),
        });
        return { events, txns: [] };
    }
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
                reason: reasonOf(error),
            }),
        });
        return { events, txns: [] };
    }
}

async function persistRun(
    input: PlanInput,
    result: ConversionResult,
): Promise<{ kind: 'run'; runId: RunId }> {
    const runId = await accountingRunRepo.create({
        accountingCredentialId: input.accountingCredentialId,
        apiCredentialIds: input.apiCredentials.map((c) => c.id),
        bookings: result.bookings,
        startDate: input.startDate,
        summary: toRunSummary(result),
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

function reasonOf(error: unknown): ErrorTextList {
    return errorTextList([explanationOf(error)], '');
}

function toRunSummary(result: ConversionResult): RunSummary {
    const total = result.bookings.reduce(
        (sum, b) => Eur.add(sum, Eur.fromNumber(b.amountEur)),
        Eur.zero(),
    );
    return {
        bookingsCount: result.bookings.length,
        missingBankCurrencies: result.missingBankCurrencies,
        skippedCurrency: result.skippedCurrency,
        skippedNoBank: result.skippedNoBank,
        totalEur: Eur.toNumber(total),
        unknownsCount: result.unknowns.length,
    };
}

function unpostedBookings(run: AccountingRun): AccountingRun['bookings'] {
    return run.bookings.filter(
        (booking) => run.outcomes[booking.txnId]?.status !== 'posted',
    );
}
