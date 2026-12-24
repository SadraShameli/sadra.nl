import { z } from 'zod';

import { EMAIL_CODE_LENGTH } from '~/lib/auth/EmailLink';
import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import { ROLE_VALUES } from '~/lib/auth/roles';
import { callbackUrlSchema } from '~/lib/site/privateRoutes';

export const roleSchema = z.enum(ROLE_VALUES);

export const emailSchema = z.email().max(256).toLowerCase();

interface PasswordRule {
    readonly error: string;
    readonly isMet: (password: string) => boolean;
    readonly label: string;
}

export const PASSWORD_RULES: readonly PasswordRule[] = [
    {
        error: `Password must be at least ${PASSWORD_LENGTH.min} characters`,
        isMet: (password) => password.length >= PASSWORD_LENGTH.min,
        label: `${PASSWORD_LENGTH.min} characters`,
    },
    {
        error: 'Must contain a lowercase letter',
        isMet: (password) => /[a-z]/.test(password),
        label: 'A lowercase letter',
    },
    {
        error: 'Must contain an uppercase letter',
        isMet: (password) => /[A-Z]/.test(password),
        label: 'An uppercase letter',
    },
    {
        error: 'Must contain a digit',
        isMet: (password) => /\d/.test(password),
        label: 'A digit',
    },
];

export const passwordSchema = z
    .string()
    .max(PASSWORD_LENGTH.max)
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
        { error: 'Password is too weak or too common' },
    );

export const displayNameSchema = z
    .string()
    .trim()
    .min(1, 'Name cannot be empty')
    .max(256);

export { callbackUrlSchema } from '~/lib/site/privateRoutes';
export const optionalCallbackUrlSchema = callbackUrlSchema.optional();

export const loginInputSchema = z.object({
    callbackUrl: optionalCallbackUrlSchema,
    email: emailSchema,
    password: z.string().min(1, 'Password is required').max(256),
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
        error: 'Passwords do not match',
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
            `Enter all ${EMAIL_CODE_LENGTH} digits`,
        ),
});

export type EmailCodeInput = z.infer<typeof emailCodeInputSchema>;

export const resetPasswordInputSchema = z
    .object({
        confirm: z.string(),
        password: passwordSchema,
        token: z.string().min(1, 'Reset token is required'),
    })
    .refine((data) => data.password === data.confirm, {
        error: 'Passwords do not match',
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
                message: 'Current password is required',
                path: ['current'],
            });
        }
        if (data.password !== data.confirm) {
            context.addIssue({
                code: 'custom',
                message: 'Passwords do not match',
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
