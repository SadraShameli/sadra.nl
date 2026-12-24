'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';
import { type UseFormReturn } from 'react-hook-form';

import { useResumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/useResumeEditorFormat';
import { FormSelectField } from '~/components/FormFields';
import { ToolPanel } from '~/components/ToolPanel';
import { defaultSectionTitlesIn } from '~/lib/resume';
import { type CvInput } from '~/lib/schemas/resume';
import { cn } from '~/lib/utilities';

import { CvRichTextField } from './CvRichTextField';
import { CvTextField } from './CvTextField';

export function CvDetailsPanel({
    children,
    form,
    isLanguageFixed,
}: {
    readonly children: ReactNode;
    readonly form: UseFormReturn<CvInput>;
    readonly isLanguageFixed: boolean;
}) {
    const t = useTranslations('resume');
    const { localeOptions } = useResumeEditorFormat();
    return (
        <ToolPanel title={t('editor.detailsTitle')}>
            <div
                className={cn(
                    'grid gap-4',
                    isLanguageFixed ? 'md:grid-cols-2' : 'md:grid-cols-3',
                )}
            >
                <CvTextField
                    form={form}
                    label={t('editor.details.title')}
                    name="title"
                    placeholder={t('editor.details.titlePlaceholder')}
                />
                <CvTextField
                    form={form}
                    label={t('editor.details.headline')}
                    name="document.headline"
                />
                {!isLanguageFixed && (
                    <FormSelectField
                        control={form.control}
                        keyOf={(locale) => locale}
                        label={t('documentLanguage')}
                        name="locale"
                        onValueChange={(locale) => {
                            const current = form.getValues('document.sections');
                            for (const [index, title] of defaultSectionTitlesIn(
                                current,
                                locale,
                            ).entries()) {
                                if (title !== current[index]?.title) {
                                    form.setValue(
                                        `document.sections.${index}.title`,
                                        title,
                                        { shouldDirty: true },
                                    );
                                }
                            }
                        }}
                        options={localeOptions}
                    />
                )}
            </div>
            <CvRichTextField
                form={form}
                label={t('editor.details.summary')}
                name="document.summary"
            />
            {children}
        </ToolPanel>
    );
}
