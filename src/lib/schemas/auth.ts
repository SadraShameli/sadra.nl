import { z } from 'zod';

import { EMAIL_CODE_LENGTH } from '~/lib/auth/EmailLink';
import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import { ROLE_VALUES } from '~/lib/auth/roles';
import { errorText } from '~/lib/i18n/ErrorText';
import { formNameSchema, tooLongText } from '~/lib/schemas/formText';
import { callbackUrlSchema } from '~/lib/site/privateRoutes';

const MAX_TEXT_LENGTH = 256;

export const roleSchema = z.enum(ROLE_VALUES);

export const emailSchema = z
    .email(errorText('validation.enterEmail'))
    .max(MAX_TEXT_LENGTH, tooLongText(MAX_TEXT_LENGTH))
    .toLowerCase();

export enum PasswordRuleName {
    Digit = 'digit',
    Length = 'length',
    Lowercase = 'lowercase',
    Uppercase = 'uppercase',
}

interface PasswordRule {
    readonly error: string;
    readonly isMet: (password: string) => boolean;
    readonly name: PasswordRuleName;
}

export const PASSWORD_RULES: readonly PasswordRule[] = [
    {
        error: errorText('auth.passwordTooShort', { min: PASSWORD_LENGTH.min }),
        isMet: (password) => password.length >= PASSWORD_LENGTH.min,
        name: PasswordRuleName.Length,
    },
    {
        error: errorText('auth.passwordLowercase'),
        isMet: (password) => /[a-z]/.test(password),
        name: PasswordRuleName.Lowercase,
    },
    {
        error: errorText('auth.passwordUppercase'),
        isMet: (password) => /[A-Z]/.test(password),
        name: PasswordRuleName.Uppercase,
    },
    {
        error: errorText('auth.passwordDigit'),
        isMet: (password) => /\d/.test(password),
        name: PasswordRuleName.Digit,
    },
];

export const passwordSchema = z
    .string()
    .max(PASSWORD_LENGTH.max, tooLongText(PASSWORD_LENGTH.max))
    .superRefine((password, context) => {
        for (const rule of PASSWORD_RULES) {
            if (!rule.isMet(password)) {
                context.addIssue({ code: 'custom', message: rule.error });
            }
        }
    })
    .refine(
        async (password) => {
            const { default: zxcvbn } = await import('zxcvbn');
            return zxcvbn(password).score >= 2;
        },
        { error: errorText('auth.passwordWeak') },
    );

export const displayNameSchema = formNameSchema(256);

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

export const emailCodeInputSchema = z.object({
    code: z
        .string()
        .regex(
            new RegExp(String.raw`^\d{${EMAIL_CODE_LENGTH}}$`, 'u'),
            errorText('auth.codeIncomplete', { digits: EMAIL_CODE_LENGTH }),
        ),
});

export type EmailCodeInput = z.infer<typeof emailCodeInputSchema>;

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
