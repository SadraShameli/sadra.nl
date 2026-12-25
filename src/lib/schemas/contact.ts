import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

const MESSAGE_MIN = 10;
const ONE_LINE = /^[^\p{Cc}\p{Zl}\p{Zp}]*$/u;

const ADDRESS = z.email(errorText('contact.email')).max(256);

export const contactInputSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, { abort: true, error: errorText('contact.emailRequired') })
        .pipe(ADDRESS),
    honeypot: z.string().optional(),
    message: z
        .string()
        .trim()
        .min(1, { abort: true, error: errorText('contact.messageRequired') })
        .min(
            MESSAGE_MIN,
            errorText('contact.messageTooShort', { min: MESSAGE_MIN }),
        )
        .max(4000, errorText('contact.messageTooLong')),
    name: z
        .string()
        .trim()
        .min(1, errorText('contact.nameRequired'))
        .max(100, errorText('contact.nameTooLong'))
        .regex(ONE_LINE, errorText('contact.nameOneLine')),
});

export type ContactInput = z.infer<typeof contactInputSchema>;
