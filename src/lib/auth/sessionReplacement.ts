import { createAuthMiddleware } from 'better-auth/api';

export const retireReplacedSession = createAuthMiddleware(async (ctx) => {
    const next = ctx.context.newSession;
    if (!next || next.session.impersonatedBy) return;
    const token = await ctx.getSignedCookie(
        ctx.context.authCookies.sessionToken.name,
        ctx.context.secret,
    );
    if (!token || token === next.session.token) return;
    const adapter = ctx.context.internalAdapter;
    const previous = await adapter.findSession(token);
    if (
        previous?.user.id === next.user.id &&
        !previous.session.impersonatedBy
    ) {
        await adapter.deleteSession(token);
    }
});
