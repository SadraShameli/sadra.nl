import type { ReactElement } from 'react';

import { render } from 'react-email';

import type { EmailKind } from '~/lib/email/EmailKind';

export abstract class EmailMessage {
    abstract readonly kind: EmailKind;
    readonly replyTo: null | string = null;
    abstract readonly subject: string;
    abstract readonly to: string;

    headers(): Readonly<Record<string, string>> {
        return {};
    }

    render(): Promise<string> {
        return render(this.content());
    }

    renderText(): Promise<string> {
        return render(this.content(), { plainText: true });
    }

    protected abstract content(): ReactElement;
}
