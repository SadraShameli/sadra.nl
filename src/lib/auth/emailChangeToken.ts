import { z } from 'zod';

const verificationSchema = z.object({
    email: z.email(),
    updateTo: z.never().optional(),
});
const emailChangeSchema = z.object({ updateTo: z.email() });

const tokenPayloadSchema = z.string().transform((token, context): unknown => {
    const payload = token.split('.', 2)[1] ?? '';
    try {
        return JSON.parse(Buffer.from(payload, 'base64url').toString());
    } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        context.addIssue({ code: 'custom', message: 'Not a signed token' });
        return z.NEVER;
    }
});

export function isEmailChangeToken(token: unknown): boolean {
    return tokenPayloadSchema.pipe(emailChangeSchema).safeParse(token).success;
}

export function signedLinkEmail(token: string): null | string {
    const { data } = tokenPayloadSchema
        .pipe(verificationSchema)
        .safeParse(token);
    return data?.email ?? null;
}
