import { EmailMessage } from '~/lib/email/message';
import { sensorHubTabHref, SensorHubTabId } from '~/lib/site/sensorHubTab';
import { getPublicSiteOrigin } from '~/lib/site/url';

export const ALL_FRACTION_DIGITS = 20;

export abstract class NotificationEmail extends EmailMessage {
    override headers(): Readonly<Record<string, string>> {
        return { 'List-Unsubscribe': `<${notificationSettingsUrl()}>` };
    }
}

export function notificationSettingsUrl(): string {
    return `${getPublicSiteOrigin()}${sensorHubTabHref(SensorHubTabId.Subscriptions)}`;
}
