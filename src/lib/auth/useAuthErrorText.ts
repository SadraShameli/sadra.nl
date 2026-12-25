'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { z } from 'zod';

import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';
import { sentenceOf } from '~/lib/i18n/sentenceOf';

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
            const known = authErrorCodeSchema.safeParse(code);
            if (known.success) return sentenceOf(t(`codes.${known.data}`));
            return status === TOO_MANY_REQUESTS
                ? t('tooManyRequests')
                : fallback;
        },
        [t],
    );
}
