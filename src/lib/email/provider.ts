import { Lettermint } from 'lettermint';
import { Resend } from 'resend';

import type { EmailKind } from '~/lib/email/EmailKind';

import { captureError } from '~/lib/observability/logger';

export interface EmailSendArguments {
    from: string;
    headers: Readonly<Record<string, string>>;
    html: string;
    kind: EmailKind;
    replyTo: null | string;
    subject: string;
    text: string;
    to: string;
}

class ResendRejectionError extends Error {
    constructor(reason: string) {
        super(`Resend rejected the message: ${reason}`);
        this.name = 'ResendRejectionError';
    }
}

export abstract class EmailProvider {
    abstract send(arguments_: EmailSendArguments): Promise<void>;
}

export class FallbackEmailProvider extends EmailProvider {
    constructor(
        private readonly primary: EmailProvider,
        private readonly fallback: EmailProvider,
    ) {
        super();
    }

    override async send(arguments_: EmailSendArguments): Promise<void> {
        try {
            await this.primary.send(arguments_);
        } catch (primaryError) {
            captureError(primaryError, {
                fields: { kind: arguments_.kind },
                tag: 'email.primary',
            });
            try {
                await this.fallback.send(arguments_);
            } catch (fallbackError) {
                captureError(fallbackError, {
                    fields: { kind: arguments_.kind },
                    tag: 'email.fallback',
                });
                throw fallbackError;
            }
        }
    }
}

export class LettermintProvider extends EmailProvider {
    constructor(private readonly token: string) {
        super();
    }

    override async send(arguments_: EmailSendArguments): Promise<void> {
        const client = new Lettermint({ sendingToken: this.token.trim() });
        await client.emails.send({
            from: arguments_.from,
            headers: { ...arguments_.headers },
            html: arguments_.html,
            ...(arguments_.replyTo !== null && {
                reply_to: [arguments_.replyTo],
            }),
            subject: arguments_.subject,
            text: arguments_.text,
            to: [arguments_.to],
        });
    }
}

export class ResendProvider extends EmailProvider {
    private readonly client: Resend;

    constructor(apiKey: string) {
        super();
        this.client = new Resend(apiKey);
    }

    override async send(arguments_: EmailSendArguments): Promise<void> {
        const { error } = await this.client.emails.send({
            from: arguments_.from,
            headers: { ...arguments_.headers },
            html: arguments_.html,
            ...(arguments_.replyTo !== null && {
                replyTo: arguments_.replyTo,
            }),
            subject: arguments_.subject,
            text: arguments_.text,
            to: arguments_.to,
        });
        if (error !== null) throw new ResendRejectionError(error.message);
    }
}
