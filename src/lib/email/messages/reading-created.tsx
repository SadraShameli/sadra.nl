import type { ReactElement } from 'react';

import { Heading, Text } from 'react-email';

import { EmailKind } from '~/lib/email/EmailKind';
import {
    ALL_FRACTION_DIGITS,
    NotificationEmail,
    notificationSettingsUrl,
} from '~/lib/email/NotificationEmail';
import { BaseEmail } from '~/lib/email/templates/base';
import { type TextContext } from '~/lib/i18n/Translator';

interface ReadingCreatedTemplateProperties {
    deviceName?: string;
    locationName?: string;
    sensorReadings: SensorReading[];
}

interface SensorReading {
    name: string;
    unit: null | string;
    value: number;
}

export class ReadingCreatedEmail extends NotificationEmail {
    readonly kind = EmailKind.ReadingCreated;
    readonly subject: string;
    readonly to: string;

    constructor(
        private readonly text: TextContext<'email'>,
        to: string,
        private readonly parameters: ReadingCreatedTemplateProperties,
    ) {
        super();
        this.subject = text.t('reading.subject');
        this.to = to;
    }

    protected content(): ReactElement {
        return <ReadingCreatedTemplate text={this.text} {...this.parameters} />;
    }
}

function ReadingCreatedTemplate({
    deviceName = '-',
    locationName = '-',
    sensorReadings,
    text,
}: ReadingCreatedTemplateProperties & { text: TextContext<'email'> }) {
    const { format, t } = text;
    return (
        <BaseEmail
            notificationSettingsUrl={notificationSettingsUrl()}
            preview={t('reading.preview')}
            text={text}
        >
            <Heading className="m-0 mb-4 font-serif text-3xl font-normal text-ink">
                {t('reading.title')}
            </Heading>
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
            <Text className="mt-4 mb-2 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {t('reading.readings')}
            </Text>
            {sensorReadings.map((r, index) => (
                <Text
                    className="m-0 border-b border-line-faint py-1.5 text-sm/snug text-ink-soft"
                    key={String(index)}
                >
                    <span className="text-ink-muted">{r.name}: </span>
                    {format.decimal(r.value, ALL_FRACTION_DIGITS)}
                    {r.unit ? ` ${r.unit}` : ''}
                </Text>
            ))}
        </BaseEmail>
    );
}
