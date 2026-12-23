'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { z } from 'zod';

import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';

const TOO_MANY_REQUESTS = 429;

const authErrorCodeSchema = z.enum(AuthErrorCode);

interface AuthClientError {
    readonly code?: string | undefined;
    readonly status?: number;
}

type AuthErrorTranslator = (error: AuthClientError, fallback: string) => string;

export function useAuthErrorText(): AuthErrorTranslator {
    const t = useTranslations('errors.auth');
    return useCallback(
        ({ code, status }, fallback) => {
            if (status === TOO_MANY_REQUESTS) return t('tooManyRequests');
            const known = authErrorCodeSchema.safeParse(code);
            return known.success ? t(`codes.${known.data}`) : fallback;
        },
        [t],
    );
}
