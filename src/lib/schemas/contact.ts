import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

const MESSAGE_MIN = 10;

export const contactInputSchema = z.object({
    email: z.email(errorText('contact.email')).max(256),
    honeypot: z.string().max(0).optional(),
    message: z
        .string()
        .trim()
        .min(
            MESSAGE_MIN,
            errorText('contact.messageTooShort', { min: MESSAGE_MIN }),
        )
        .max(4000, errorText('contact.messageTooLong')),
    name: z
        .string()
        .trim()
        .min(1, errorText('contact.nameRequired'))
        .max(100, errorText('contact.nameTooLong')),
});

export type ContactInput = z.infer<typeof contactInputSchema>;
