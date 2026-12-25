'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';
import { type UseFormReturn } from 'react-hook-form';

import { ToolPanel } from '~/components/ToolPanel';
import { type CvInput } from '~/lib/schemas/resume';

import { RemoveItemButton } from './CvListControls';
import { type CvSectionPath } from './cvPaths';
import { CvTextField } from './CvTextField';

export function CvSectionPanel({
    children,
    form,
    onRemove,
    path,
    title,
}: {
    readonly children: ReactNode;
    readonly form: UseFormReturn<CvInput>;
    readonly onRemove: () => () => void;
    readonly path: CvSectionPath;
    readonly title: string;
}) {
    const t = useTranslations('resume.editor.sections');
    return (
        <ToolPanel
            actions={<RemoveItemButton label={title} onRemove={onRemove} />}
            aria-label={title}
            role="group"
            title={
                <CvTextField
                    className="w-72 max-w-full font-semibold md:w-96 md:text-base"
                    form={form}
                    isLabelHidden
                    label={t('title')}
                    name={`${path}.title`}
                    placeholder={t('title')}
                />
            }
            titleAs="div"
        >
            {children}
        </ToolPanel>
    );
}
