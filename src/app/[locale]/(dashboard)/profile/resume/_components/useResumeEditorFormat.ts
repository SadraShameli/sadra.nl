'use client';

import { useLocale } from 'next-intl';
import { useMemo } from 'react';

import {
    type ResumeEditorFormat,
    resumeEditorFormat,
} from './resumeEditorFormat';

export function useResumeEditorFormat(): ResumeEditorFormat {
    const locale = useLocale();
    return useMemo(() => resumeEditorFormat(locale), [locale]);
}
