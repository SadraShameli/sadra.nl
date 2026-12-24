import 'server-only';
import { and, eq } from 'drizzle-orm';
import { after } from 'next/server';

import { type EmailMessage, mailer } from '~/lib/email';
import { DEFAULT_LOCALE } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { type TextContext } from '~/lib/i18n/Translator';
import { type EventType } from '~/lib/notify/types';
import { captureError } from '~/lib/observability/logger';
import { db, notificationPreference, user } from '~/server/db';

const SUBSCRIBER_TEXT = textIn(DEFAULT_LOCALE, 'email');

type EmailFactory = (text: TextContext<'email'>, to: string) => EmailMessage;

export function scheduleFanOut(
    eventType: EventType,
    factory: EmailFactory,
    tag: string,
): void {
    after(async () => {
        try {
            await fanOutEvent(eventType, factory);
        } catch (error: unknown) {
            captureError(error, { tag });
        }
    });
}

async function fanOutEvent(
    eventType: EventType,
    factory: EmailFactory,
): Promise<void> {
    const subscribers = await db
        .select({ email: user.email, userId: user.id })
        .from(notificationPreference)
        .innerJoin(user, eq(user.id, notificationPreference.userId))
        .where(
            and(
                eq(notificationPreference.eventType, eventType),
                eq(notificationPreference.enabled, true),
            ),
        );

    await Promise.all(
        subscribers.map(async ({ email, userId }) => {
            if (!email) return;
            try {
                await mailer.send(factory(SUBSCRIBER_TEXT, email));
            } catch (error: unknown) {
                captureError(error, {
                    fields: { eventType, userId },
                    tag: 'notify.fanOut',
                });
            }
        }),
    );
}
