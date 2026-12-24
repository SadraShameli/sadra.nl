import { z } from 'zod';

const ONE_LINE = /^[^\p{Cc}\p{Zl}\p{Zp}]*$/u;

export const contactInputSchema = z.object({
    email: z.email('Enter a valid email').max(256),
    honeypot: z.string().optional(),
    message: z
        .string()
        .trim()
        .min(10, 'Message must be at least 10 characters')
        .max(4000, 'Message is too long'),
    name: z
        .string()
        .trim()
        .min(1, 'Name is required')
        .max(100, 'Name is too long')
        .regex(ONE_LINE, 'Name must be on one line'),
});

export type ContactInput = z.infer<typeof contactInputSchema>;
