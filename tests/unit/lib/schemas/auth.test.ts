import { zodResolver } from '@hookform/resolvers/zod';
import { describe, expect, it } from 'vitest';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import {
    callbackUrlSchema,
    displayNameSchema,
    emailCodeInputSchema,
    emailSchema,
    forgotPasswordInputSchema,
    isHardToGuess,
    loginInputSchema,
    PASSWORD_RULES,
    PasswordRuleName,
    passwordSchema,
    resetPasswordInputSchema,
    signupInputSchema,
    updateAccountInputSchema,
} from '~/lib/schemas/auth';

describe('emailSchema', () => {
    it('accepts a valid email and lowercases it', () => {
        const r = emailSchema.safeParse('Foo@BAR.com');
        expect(r.success).toBe(true);
        expect(r.data).toBe('foo@bar.com');
    });

    it('rejects non-email strings', () => {
        expect(emailSchema.safeParse('not-an-email').success).toBe(false);
        expect(emailSchema.safeParse('foo@').success).toBe(false);
        expect(emailSchema.safeParse('').success).toBe(false);
    });

    it('rejects emails over the length cap', () => {
        const long = `${'a'.repeat(250)}@x.test`;
        expect(emailSchema.safeParse(long).success).toBe(false);
    });
});

describe('passwordSchema', () => {
    it('rejects passwords under 12 characters', async () => {
        await expect(
            passwordSchema.safeParseAsync('Aa1bcdef'),
        ).resolves.toMatchObject({
            success: false,
        });
    });

    it('rejects passwords without an uppercase letter', async () => {
        await expect(
            passwordSchema.safeParseAsync('aaaaaaaaaa1!'),
        ).resolves.toMatchObject({
            success: false,
        });
    });

    it('rejects passwords without a lowercase letter', async () => {
        await expect(
            passwordSchema.safeParseAsync('AAAAAAAAAA1!'),
        ).resolves.toMatchObject({
            success: false,
        });
    });

    it('rejects passwords without a digit', async () => {
        await expect(
            passwordSchema.safeParseAsync('Aaaaaaaaaaaa'),
        ).resolves.toMatchObject({
            success: false,
        });
    });

    it('rejects common passwords (case-insensitive)', async () => {
        await expect(
            passwordSchema.safeParseAsync('Password123'),
        ).resolves.toMatchObject({
            success: false,
        });
        await expect(
            passwordSchema.safeParseAsync('PASSWORD123'),
        ).resolves.toMatchObject({
            success: false,
        });
    });

    it('accepts a strong password', async () => {
        await expect(
            passwordSchema.safeParseAsync('CorrectHorseBattery9'),
        ).resolves.toMatchObject({
            success: true,
        });
    });
});

describe('isHardToGuess', () => {
    it('judges a password that is too long by how it reads, not by its length', async () => {
        const long = 'Correct4Horse!Battery-Staple_'.repeat(12);
        expect(long.length).toBeGreaterThan(256);
        expect(await isHardToGuess(long)).toBe(true);
    });
});

describe('PASSWORD_RULES', () => {
    it('names the four rules and drives the schema errors', async () => {
        expect(PASSWORD_RULES.map(({ name }) => name)).toEqual([
            PasswordRuleName.Length,
            PasswordRuleName.Lowercase,
            PasswordRuleName.Uppercase,
            PasswordRuleName.Digit,
        ]);
        expect(PASSWORD_RULES.map(({ isMet }) => isMet('abc'))).toEqual([
            false,
            true,
            false,
            false,
        ]);
        const result = await passwordSchema.safeParseAsync('abc');
        const messages = result.error?.issues.map(({ message }) =>
            errorTextIn(Locale.English)(message),
        );
        expect(messages).toEqual(
            expect.arrayContaining([
                'Use at least 12 characters',
                'Use at least one capital letter',
                'Use at least one number',
            ]),
        );
    });
});

describe('emailCodeInputSchema', () => {
    it('takes exactly six digits', () => {
        expect(emailCodeInputSchema.parse({ code: '012345' })).toEqual({
            code: '012345',
        });
        for (const code of ['', '12345', '1234567', '12345a', '123456\n']) {
            expect(
                errorTextIn(Locale.English)(
                    emailCodeInputSchema.safeParse({ code }).error?.issues[0]
                        ?.message ?? '',
                ),
            ).toBe('Enter all 6 digits');
        }
    });
});

describe('displayNameSchema', () => {
    it('trims and accepts a valid name', () => {
        const r = displayNameSchema.safeParse('  Ada Lovelace  ');
        expect(r.success).toBe(true);
        expect(r.data).toBe('Ada Lovelace');
    });

    it('rejects empty / whitespace-only names', () => {
        expect(displayNameSchema.safeParse('').success).toBe(false);
        expect(displayNameSchema.safeParse(' '.repeat(3)).success).toBe(false);
    });
});

describe('callbackUrlSchema (same-origin guard)', () => {
    it('accepts a same-origin path', () => {
        expect(callbackUrlSchema.safeParse('/profile').success).toBe(true);
        expect(
            callbackUrlSchema.safeParse('/profile/trade-checklist/journal')
                .success,
        ).toBe(true);
    });

    it('rejects protocol-relative URLs (open-redirect surface)', () => {
        expect(callbackUrlSchema.safeParse('//evil.test').success).toBe(false);
    });

    it('rejects absolute URLs', () => {
        expect(callbackUrlSchema.safeParse('https://evil.test').success).toBe(
            false,
        );
        expect(
            callbackUrlSchema.safeParse('https://evil.test/path').success,
        ).toBe(false);
    });

    it('rejects paths missing the leading slash', () => {
        expect(callbackUrlSchema.safeParse('profile').success).toBe(false);
    });

    it('rejects callback URLs over the length cap', () => {
        const long = `/${'a'.repeat(520)}`;
        expect(callbackUrlSchema.safeParse(long).success).toBe(false);
    });
});

describe('loginInputSchema', () => {
    it('accepts a valid payload', () => {
        const r = loginInputSchema.safeParse({
            email: 'a@b.test',
            password: 'whatever',
        });
        expect(r.success).toBe(true);
    });

    it('rejects an empty password', () => {
        const r = loginInputSchema.safeParse({
            email: 'a@b.test',
            password: '',
        });
        expect(r.success).toBe(false);
    });

    it('rejects an invalid email even if password is fine', () => {
        const r = loginInputSchema.safeParse({
            email: 'not-an-email',
            password: 'whatever',
        });
        expect(r.success).toBe(false);
    });

    it('rejects an off-origin callbackUrl', () => {
        const r = loginInputSchema.safeParse({
            callbackUrl: 'https://evil.test',
            email: 'a@b.test',
            password: 'whatever',
        });
        expect(r.success).toBe(false);
    });
});

describe('signupInputSchema', () => {
    it('reports a common password through the form resolver', async () => {
        const result = await zodResolver(signupInputSchema)(
            {
                confirm: 'Password1234',
                email: 'a@b.test',
                name: 'A',
                password: 'Password1234',
            },
            undefined,
            { fields: {}, shouldUseNativeValidation: false },
        );
        expect(
            errorTextIn(Locale.English)(result.errors.password?.message ?? ''),
        ).toBe(
            'This password is too easy to guess. Make it longer or use a few unrelated words.',
        );
    });

    it('reports a mismatch together with the other wrong fields', async () => {
        const r = await signupInputSchema.safeParseAsync({
            confirm: 'CorrectHorseBattery8',
            email: 'nope',
            name: '',
            password: 'CorrectHorseBattery9',
        });
        expect(new Set(r.error?.issues.map(({ path }) => path[0]))).toEqual(
            new Set(['confirm', 'email', 'name']),
        );
    });

    it('rejects mismatched passwords', async () => {
        const r = await signupInputSchema.safeParseAsync({
            confirm: 'CorrectHorseBattery8',
            email: 'a@b.test',
            name: 'A',
            password: 'CorrectHorseBattery9',
        });
        expect(r.success).toBe(false);
    });

    it('accepts a valid signup payload', async () => {
        const r = await signupInputSchema.safeParseAsync({
            confirm: 'CorrectHorseBattery9',
            email: 'a@b.test',
            name: 'A',
            password: 'CorrectHorseBattery9',
        });
        expect(r.success).toBe(true);
    });

    it('refuses weak passwords even when confirm matches', async () => {
        const r = await signupInputSchema.safeParseAsync({
            confirm: 'password',
            email: 'a@b.test',
            name: 'A',
            password: 'password',
        });
        expect(r.success).toBe(false);
    });
});

describe('forgotPasswordInputSchema', () => {
    it('accepts a valid email', () => {
        expect(
            forgotPasswordInputSchema.safeParse({ email: 'a@b.test' }).success,
        ).toBe(true);
    });

    it('rejects garbage email', () => {
        expect(
            forgotPasswordInputSchema.safeParse({ email: 'x' }).success,
        ).toBe(false);
    });
});

describe('resetPasswordInputSchema', () => {
    it('requires a non-empty token', async () => {
        const r = await resetPasswordInputSchema.safeParseAsync({
            confirm: 'CorrectHorseBattery9',
            password: 'CorrectHorseBattery9',
            token: '',
        });
        expect(r.success).toBe(false);
    });

    it('rejects mismatched passwords', async () => {
        const r = await resetPasswordInputSchema.safeParseAsync({
            confirm: 'CorrectHorseBattery8',
            password: 'CorrectHorseBattery9',
            token: 'abc',
        });
        expect(r.success).toBe(false);
    });

    it('accepts a valid reset payload', async () => {
        const r = await resetPasswordInputSchema.safeParseAsync({
            confirm: 'CorrectHorseBattery9',
            password: 'CorrectHorseBattery9',
            token: 'abc',
        });
        expect(r.success).toBe(true);
    });
});

describe('updateAccountInputSchema', () => {
    const account = {
        confirm: '',
        current: '',
        email: 'ada@example.test',
        name: 'Ada',
        password: '',
    };

    it('accepts a name and email change without touching the password', async () => {
        const r = await updateAccountInputSchema.safeParseAsync(account);
        expect(r.success).toBe(true);
    });

    it('lowercases the email', async () => {
        const r = await updateAccountInputSchema.safeParseAsync({
            ...account,
            email: 'X@Y.TEST',
        });
        expect(r.data?.email).toBe('x@y.test');
    });

    it('rejects an empty name and a garbage email', async () => {
        const r = await updateAccountInputSchema.safeParseAsync({
            ...account,
            email: 'bad',
            name: '  ',
        });
        expect(new Set(r.error?.issues.map((issue) => issue.path[0]))).toEqual(
            new Set(['email', 'name']),
        );
    });

    it('requires the current password for a new one', async () => {
        const r = await updateAccountInputSchema.safeParseAsync({
            ...account,
            confirm: 'CorrectHorseBattery9',
            password: 'CorrectHorseBattery9',
        });
        expect(r.error?.issues.map((issue) => issue.path[0])).toEqual([
            'current',
        ]);
    });

    it('rejects mismatched new passwords', async () => {
        const r = await updateAccountInputSchema.safeParseAsync({
            ...account,
            confirm: 'CorrectHorseBattery8',
            current: 'whatever',
            password: 'CorrectHorseBattery9',
        });
        expect(r.error?.issues.map((issue) => issue.path[0])).toEqual([
            'confirm',
        ]);
    });

    it('accepts a full password change', async () => {
        const r = await updateAccountInputSchema.safeParseAsync({
            ...account,
            confirm: 'CorrectHorseBattery9',
            current: 'whatever',
            password: 'CorrectHorseBattery9',
        });
        expect(r.success).toBe(true);
    });
});
