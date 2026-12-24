import type { ReactElement } from 'react';

import { Heading, Hr, Text } from 'react-email';
import { z } from 'zod';

import { EmailKind } from '~/lib/email/EmailKind';
import { EmailMessage } from '~/lib/email/message';
import { OWNER_TEXT } from '~/lib/email/ownerText';
import { BaseEmail } from '~/lib/email/templates/base';

const replyAddressSchema = z.email().max(256);

interface ContactFormTemplateProperties {
    email: string;
    ip: string;
    message: string;
    name: string;
}

export class ContactFormEmail extends EmailMessage {
    readonly kind = EmailKind.ContactForm;
    override readonly replyTo: string;
    readonly subject: string;
    readonly to: string;

    constructor(
        to: string,
        private readonly name: string,
        senderEmail: string,
        private readonly ip: string,
        private readonly message: string,
    ) {
        super();
        this.replyTo = replyAddressSchema.parse(senderEmail);
        this.subject = `Contact form: ${name}`;
        this.to = to;
    }

    protected content(): ReactElement {
        return (
            <ContactFormTemplate
                email={this.replyTo}
                ip={this.ip}
                message={this.message}
                name={this.name}
            />
        );
    }
}

function ContactFormTemplate({
    email,
    ip,
    message,
    name,
}: ContactFormTemplateProperties) {
    return (
        <BaseEmail preview={`Contact from ${name}`} text={OWNER_TEXT}>
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                New message
            </Heading>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                From
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">
                {name} &lt;{email}&gt;
            </Text>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                IP
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">{ip}</Text>
            <Hr className="my-5 border-line" />
            <Text className="mt-0 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Message
            </Text>
            <Text className="m-0 text-sm/6 whitespace-pre-wrap text-ink-soft">
                {message}
            </Text>
        </BaseEmail>
    );
}
