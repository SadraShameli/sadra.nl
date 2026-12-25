'use client';

import { useEffect } from 'react';
import { config } from 'zod';

import { plainIssueText } from '~/lib/plainIssueText';

export function ZodLocale() {
    useEffect(() => {
        config({ localeError: plainIssueText });
    }, []);
    return null;
}
