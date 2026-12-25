import { and, eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import type { BankAccount } from '~/lib/accounting/core/types';
import type {
    DecryptedCredential,
    FileCredential,
    FileInput,
    UnavailableSource,
} from '~/lib/accounting/runner-types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import {
    ExplainedError,
    explanationOf,
} from '~/lib/accounting/core/ExplainedError';
import { type RuleSet } from '~/lib/accounting/core/rules/rule-set';
import {
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/index';
import { loadRuleSet } from '~/lib/accounting/rules/load';
import { runPlan } from '~/lib/accounting/runner';
import { asSseResponse } from '~/lib/accounting/sse';
import { isRoot } from '~/lib/auth/roles';
import { getServerSession } from '~/lib/auth/server';
import { openSecret } from '~/lib/crypto/secrets';
import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import { captureError } from '~/lib/observability/logger';
import { isWithinRateLimit } from '~/lib/observability/rate-limit';
import { runPlanRequestSchema } from '~/lib/schemas/accounting';
import { accountingBankAccount, accountingCredential, db } from '~/server/db';

export async function POST(request: NextRequest) {
    const session = await getServerSession();
    if (!session?.user.id || !isRoot(session.user.role)) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const userId = session.user.id;
    const isOk = await isWithinRateLimit({
        bucket: 'accounting:run',
        key: userId,
        max: 20,
        windowMs: 60 * 60 * 1000,
    });
    if (!isOk) {
        return NextResponse.json(
            { error: 'too_many_requests' },
            { status: 429 },
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
    }
    const parsed = runPlanRequestSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                details: z.treeifyError(parsed.error),
                error: 'invalid_payload',
            },
            { status: 400 },
        );
    }
    const input = parsed.data;

    const unavailableSources: UnavailableSource[] = [];
    const reportUnavailable = (credentialId: string, error: unknown) => {
        captureError(error, {
            fields: { credentialId },
            tag: 'accounting.run.loadCredential',
        });
        unavailableSources.push({
            credentialId,
            message: explanationOf(error),
        });
    };

    const apiCredentials: DecryptedCredential[] = [];
    for (const credentialId of input.apiCredentialIds) {
        try {
            apiCredentials.push(await loadCredential(credentialId, userId));
        } catch (error) {
            reportUnavailable(credentialId, error);
        }
    }

    const fileInputs: FileInput[] = [];
    for (const { content, credentialId, payer } of input.files) {
        try {
            const credential = await loadFileCredential(credentialId, userId);
            fileInputs.push({ content, credential, payer });
        } catch (error) {
            reportUnavailable(credentialId, error);
        }
    }

    const { bankAccounts, ruleSet } = await loadRoutingConfig(
        input.accountingCredentialId,
        userId,
    );

    const stream = runPlan({
        accountingCredentialId: input.accountingCredentialId,
        apiCredentials,
        bankAccounts,
        fileInputs,
        ruleSet,
        sourceIds: [
            ...input.apiCredentialIds,
            ...input.files.map(({ credentialId }) => credentialId),
        ],
        startDate: input.startDate,
        unavailableSources,
        userId,
    });

    return asSseResponse(stream);
}

async function loadCredential(
    id: string,
    userId: string,
): Promise<DecryptedCredential> {
    const [row] = await db
        .select({
            ciphertext: accountingCredential.ciphertext,
            id: accountingCredential.id,
            kind: accountingCredential.kind,
            meta: accountingCredential.meta,
        })
        .from(accountingCredential)
        .where(
            and(
                eq(accountingCredential.id, id),
                eq(accountingCredential.userId, userId),
            ),
        )
        .limit(1);
    if (!row) {
        throw new ExplainedError(errorText('accounting.runLog.apiSourceGone'));
    }
    const descriptor = CredentialRegistry.instance.get(row.kind);
    if (descriptor?.role !== CredentialRole.Transactions) {
        throw new ExplainedError(
            errorText('accounting.runLog.apiSourceMissing', {
                credentialKind: row.kind,
            }),
        );
    }
    const secret = await openStoredKey(row.ciphertext, descriptor.label);
    return { id: row.id, kind: row.kind, meta: row.meta, secret };
}

async function loadFileCredential(
    id: string,
    userId: string,
): Promise<FileCredential> {
    const [row] = await db
        .select({
            id: accountingCredential.id,
            kind: accountingCredential.kind,
        })
        .from(accountingCredential)
        .where(
            and(
                eq(accountingCredential.id, id),
                eq(accountingCredential.userId, userId),
            ),
        )
        .limit(1);
    if (!row) {
        throw new ExplainedError(errorText('accounting.runLog.fileSourceGone'));
    }
    const descriptor = CredentialRegistry.instance.get(row.kind);
    if (descriptor?.role !== CredentialRole.Transactions) {
        throw new ExplainedError(
            errorText('accounting.runLog.fileSourceMissing', {
                credentialKind: row.kind,
            }),
        );
    }
    return { id: row.id, kind: row.kind };
}

async function loadRoutingConfig(
    credentialId: string | undefined,
    userId: string,
): Promise<{ bankAccounts: BankAccount[]; ruleSet: RuleSet }> {
    if (!credentialId)
        return {
            bankAccounts: [],
            ruleSet: await loadRuleSet(undefined, userId),
        };
    const bankAccountFilter = and(
        eq(accountingBankAccount.credentialId, credentialId),
        eq(accountingBankAccount.userId, userId),
    );
    const [ruleSet, bankRows] = await Promise.all([
        loadRuleSet(credentialId, userId),
        db.select().from(accountingBankAccount).where(bankAccountFilter),
    ]);
    return {
        bankAccounts: bankRows.map((b) => ({
            currency: currencyCodeSchema.parse(b.currency),
            ledger: { id: b.ledgerId, label: b.ledgerLabel },
        })),
        ruleSet,
    };
}

async function openStoredKey(
    ciphertext: null | string,
    label: string,
): Promise<string> {
    const failed = (reason: string, cause?: unknown) =>
        new ExplainedError(
            errorText('accounting.runLog.apiFetchFailed', {
                label,
                reason: errorTextList([reason], ''),
            }),
            { cause },
        );
    if (ciphertext === null) {
        throw failed(
            errorText('accounting.credentialWithoutSecret', { kind: label }),
        );
    }
    try {
        return await openSecret(ciphertext);
    } catch (error) {
        throw failed(errorText('accounting.keyUnreadable'), error);
    }
}

export const maxDuration = 60;
