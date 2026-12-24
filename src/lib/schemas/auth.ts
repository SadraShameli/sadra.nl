import { z } from 'zod';

import { ROLE_VALUES } from '~/lib/auth/roles';
import { errorText } from '~/lib/i18n/ErrorText';
import { callbackUrlSchema } from '~/lib/site/privateRoutes';

const PASSWORD_MIN_LENGTH = 12;

export const roleSchema = z.enum(ROLE_VALUES);

export const emailSchema = z.email().max(256).toLowerCase();

export const passwordSchema = z
    .string()
    .min(
        PASSWORD_MIN_LENGTH,
        errorText('auth.passwordTooShort', { min: PASSWORD_MIN_LENGTH }),
    )
    .max(256)
    .refine((p) => /[a-z]/.test(p), {
        error: errorText('auth.passwordLowercase'),
    })
    .refine((p) => /[A-Z]/.test(p), {
        error: errorText('auth.passwordUppercase'),
    })
    .refine((p) => /\d/.test(p), { error: errorText('auth.passwordDigit') })
    .refine(
        async (p) => {
            const { default: zxcvbn } = await import('zxcvbn');
            return zxcvbn(p).score >= 2;
        },
        { error: errorText('auth.passwordWeak') },
    );

export const displayNameSchema = z
    .string()
    .trim()
    .min(1, errorText('auth.nameEmpty'))
    .max(256);

export { callbackUrlSchema } from '~/lib/site/privateRoutes';
export const optionalCallbackUrlSchema = callbackUrlSchema.optional();

export const loginInputSchema = z.object({
    callbackUrl: optionalCallbackUrlSchema,
    email: emailSchema,
    password: z.string().min(1, errorText('auth.passwordRequired')).max(256),
});

export type LoginInput = z.infer<typeof loginInputSchema>;

export const signupInputSchema = z
    .object({
        callbackUrl: optionalCallbackUrlSchema,
        confirm: z.string(),
        email: emailSchema,
        name: displayNameSchema,
        password: passwordSchema,
    })
    .refine((data) => data.password === data.confirm, {
        error: errorText('auth.passwordsDiffer'),
        path: ['confirm'],
    });

export type SignupInput = z.infer<typeof signupInputSchema>;

export const forgotPasswordInputSchema = z.object({
    email: emailSchema,
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordInputSchema>;

export const magicLinkInputSchema = z.object({
    callbackUrl: optionalCallbackUrlSchema,
    email: emailSchema,
});

export type MagicLinkInput = z.infer<typeof magicLinkInputSchema>;

export const resetPasswordInputSchema = z
    .object({
        confirm: z.string(),
        password: passwordSchema,
        token: z.string().min(1, errorText('auth.resetTokenRequired')),
    })
    .refine((data) => data.password === data.confirm, {
        error: errorText('auth.passwordsDiffer'),
        path: ['confirm'],
    });

export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>;

export const updateAccountInputSchema = z
    .object({
        confirm: z.string(),
        current: z.string().max(256),
        email: emailSchema,
        name: displayNameSchema,
        password: z.union([z.literal(''), passwordSchema]),
    })
    .superRefine((data, context) => {
        if (data.password === '') return;
        if (data.current === '') {
            context.addIssue({
                code: 'custom',
                message: errorText('auth.currentPasswordRequired'),
                path: ['current'],
            });
        }
        if (data.password !== data.confirm) {
            context.addIssue({
                code: 'custom',
                message: errorText('auth.passwordsDiffer'),
                path: ['confirm'],
            });
        }
    });

export type UpdateAccountInput = z.infer<typeof updateAccountInputSchema>;

const adminUserRoleSchema = z.enum(['admin', 'user']);

export const adminUserCreateInputSchema = z.object({
    email: emailSchema,
    name: displayNameSchema,
    password: passwordSchema,
    role: adminUserRoleSchema,
});
export type AdminUserCreateInput = z.infer<typeof adminUserCreateInputSchema>;
