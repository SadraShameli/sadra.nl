import { TRPCError } from '@trpc/server';
import { getIP } from 'better-auth/api';
import { hoursToMilliseconds } from 'date-fns';
import { createHash } from 'node:crypto';

import { authIpAddressOptions } from '~/lib/auth/rateLimitOptions';
import { ROOT_EMAIL } from '~/lib/auth/roles';
import { ContactFormEmail, mailer } from '~/lib/email';
import { errorText } from '~/lib/i18n/ErrorText';
import { captureError } from '~/lib/observability/logger';
import { isWithinRateLimit } from '~/lib/observability/rate-limit';
import { contactInputSchema } from '~/lib/schemas/contact';
import { createTRPCRouter, publicProcedure } from '~/server/api/trpc';

const LIMIT_WINDOW_MS = hoursToMilliseconds(1);
const MESSAGES_PER_EMAIL = 3;
const MESSAGES_PER_IP = 10;

export const contactRouter = createTRPCRouter({
    send: publicProcedure
        .input(contactInputSchema)
        .mutation(async ({ ctx, input }) => {
            if (input.honeypot) return { ok: true };

            const ip =
                getIP(ctx.headers, {
                    advanced: { ipAddress: authIpAddressOptions },
                }) ?? 'unknown';
            try {
                if (await isWithinContactLimits(ip, input.email)) {
                    await mailer.send(
                        new ContactFormEmail(
                            ROOT_EMAIL,
                            input.name,
                            input.email,
                            ip,
                            input.message,
                        ),
                    );
                    return { ok: true };
                }
            } catch (error) {
                captureError(error, { tag: 'contact.send' });
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('contact.sendFailed'),
                });
            }
            throw new TRPCError({
                code: 'TOO_MANY_REQUESTS',
                message: errorText('contact.tooMany'),
            });
        }),
});

async function isWithinContactLimits(
    ip: string,
    email: string,
): Promise<boolean> {
    const isIpAllowed = await isWithinRateLimit({
        bucket: 'contact:ip',
        key: ip,
        max: MESSAGES_PER_IP,
        windowMs: LIMIT_WINDOW_MS,
    });
    return (
        isIpAllowed &&
        (await isWithinRateLimit({
            bucket: 'contact:email',
            key: createHash('sha256').update(email.toLowerCase()).digest('hex'),
            max: MESSAGES_PER_EMAIL,
            windowMs: LIMIT_WINDOW_MS,
        }))
    );
}
