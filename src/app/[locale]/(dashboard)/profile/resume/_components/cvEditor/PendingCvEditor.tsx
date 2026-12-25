'use client';

import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { type CvInput, CvSectionKind } from '~/lib/schemas/resume';

import { CvDetailsPanel } from './CvDetailsPanel';
import { CvEditorActions } from './CvEditorActions';
import { AddItemButton } from './CvListControls';
import { CvSectionOrder } from './CvSectionOrder';
import { CvSectionPanel } from './CvSectionPanel';

const ADD_LABEL = {
    [CvSectionKind.Entries]: 'entries.add',
    [CvSectionKind.Languages]: 'languages.add',
    [CvSectionKind.Skills]: 'skills.addGroup',
} as const satisfies Readonly<Record<CvSectionKind, string>>;

const nothingToRestore = () => undefined;

export function PendingCvEditor({
    initial,
    isNew,
}: {
    readonly initial: CvInput;
    readonly isNew: boolean;
}) {
    const t = useTranslations('resume.editor');
    const form = useForm<CvInput>({ defaultValues: initial });
    return (
        <div className="flex flex-col gap-6">
            <CvDetailsPanel form={form} isLanguageFixed={!isNew}>
                <CvSectionOrder
                    onMove={() => undefined}
                    sections={initial.document.sections.map(({ title }) => ({
                        id: title,
                        title,
                    }))}
                />
            </CvDetailsPanel>
            {isNew &&
                initial.document.sections.map(({ id, kind, title }, index) => (
                    <CvSectionPanel
                        form={form}
                        key={id}
                        onRemove={() => nothingToRestore}
                        path={`document.sections.${index}`}
                        title={title}
                    >
                        <AddItemButton
                            label={t(ADD_LABEL[kind])}
                            onAdd={() => undefined}
                        />
                    </CvSectionPanel>
                ))}
            <CvEditorActions
                cvId={isNew ? null : ''}
                isDirty={false}
                isPending={false}
                onCancel={() => undefined}
            />
        </div>
    );
}
