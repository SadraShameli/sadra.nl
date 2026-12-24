import type { ReactElement } from 'react';

import { Heading, Text } from 'react-email';

import { EmailKind } from '~/lib/email/EmailKind';
import {
    NotificationEmail,
    notificationSettingsUrl,
} from '~/lib/email/NotificationEmail';
import { BaseEmail } from '~/lib/email/templates/base';
import { type TextContext } from '~/lib/i18n/Translator';

interface RecordingCreatedTemplateProperties {
    deviceName?: string;
    durationSeconds: null | number | undefined;
    fileName: string;
    locationName?: string;
}

export class RecordingCreatedEmail extends NotificationEmail {
    readonly kind = EmailKind.RecordingCreated;
    readonly subject: string;
    readonly to: string;

    constructor(
        private readonly text: TextContext<'email'>,
        to: string,
        private readonly parameters: RecordingCreatedTemplateProperties,
    ) {
        super();
        this.subject = text.t('recording.subject');
        this.to = to;
    }

    protected content(): ReactElement {
        return (
            <RecordingCreatedTemplate text={this.text} {...this.parameters} />
        );
    }
}

function formatDuration(seconds: null | number | undefined): string {
    return seconds == null ? '' : ` (${Math.round(seconds)}s)`;
}

function RecordingCreatedTemplate({
    deviceName = '-',
    durationSeconds,
    fileName,
    locationName = '-',
    text,
}: RecordingCreatedTemplateProperties & { text: TextContext<'email'> }) {
    const { t } = text;
    return (
        <BaseEmail
            notificationSettingsUrl={notificationSettingsUrl()}
            preview={t('recording.preview', { file: fileName })}
            text={text}
        >
            <Heading className="m-0 mb-4 font-serif text-3xl font-normal text-ink">
                {t('recording.subject')}
            </Heading>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {t('recording.file')}
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">
                {fileName}
                {formatDuration(durationSeconds)}
            </Text>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {t('labels.device')}
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">{deviceName}</Text>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {t('labels.location')}
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">
                {locationName}
            </Text>
        </BaseEmail>
    );
}
