import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { type NextRequest } from 'next/server';

import { environment } from '~/environment';
import { logger } from '~/lib/observability/logger';
import { appRouter } from '~/server/api/root';
import { createTRPCContext } from '~/server/api/trpc';

const createContext = async (request: NextRequest) => {
    return createTRPCContext({
        headers: request.headers,
    });
};

const handler = (request: NextRequest) =>
    fetchRequestHandler({
        createContext: () => createContext(request),
        endpoint: '/api/trpc',
        onError:
            environment.NODE_ENV === 'development'
                ? ({ error, path = '<no-path>' }) => {
                      const cause = error.cause;
                      logger.error(`tRPC failed on ${path}`, {
                          causeMessage:
                              cause instanceof Error
                                  ? cause.message
                                  : undefined,
                          causeName:
                              cause instanceof Error ? cause.name : undefined,
                          code: error.code,
                          message: error.message,
                      });
                  }
                : undefined,
        req: request,
        responseMeta: () => ({
            headers: new Headers({ 'Cache-Control': 'private, no-store' }),
        }),
        router: appRouter,
    });

export { handler as GET, handler as POST };
