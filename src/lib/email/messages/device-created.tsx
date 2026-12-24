import type { ReactElement } from 'react';

import { Heading, Text } from 'react-email';

import { EmailKind } from '~/lib/email/EmailKind';
import {
    NotificationEmail,
    notificationSettingsUrl,
} from '~/lib/email/NotificationEmail';
import { BaseEmail } from '~/lib/email/templates/base';
import { type TextContext } from '~/lib/i18n/Translator';

interface DeviceCreatedTemplateProperties {
    deviceId: number;
    deviceName: string;
    locationName?: string;
}

export class DeviceCreatedEmail extends NotificationEmail {
    readonly kind = EmailKind.DeviceCreated;
    readonly subject: string;
    readonly to: string;

    constructor(
        private readonly text: TextContext<'email'>,
        to: string,
        private readonly parameters: DeviceCreatedTemplateProperties,
    ) {
        super();
        this.subject = text.t('device.subject');
        this.to = to;
    }

    protected content(): ReactElement {
        return <DeviceCreatedTemplate text={this.text} {...this.parameters} />;
    }
}

function DeviceCreatedTemplate({
    deviceId,
    deviceName,
    locationName = '-',
    text,
}: DeviceCreatedTemplateProperties & { text: TextContext<'email'> }) {
    const { t } = text;
    return (
        <BaseEmail
            notificationSettingsUrl={notificationSettingsUrl()}
            preview={t('device.preview', { device: deviceName })}
            text={text}
        >
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                {t('device.title')}
            </Heading>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {t('device.name')}
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">{deviceName}</Text>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {t('device.id')}
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">{deviceId}</Text>
            <Text className="mt-4 mb-0.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {t('labels.location')}
            </Text>
            <Text className="m-0 text-sm/snug text-ink-soft">
                {locationName}
            </Text>
        </BaseEmail>
    );
}
