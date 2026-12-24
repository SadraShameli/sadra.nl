'use client';

import { useForm } from 'react-hook-form';

import { type CvInput } from '~/lib/schemas/resume';

import { CvDetailsPanel } from './CvDetailsPanel';
import { CvEditorActions } from './CvEditorActions';
import { CvSectionOrder } from './CvSectionOrder';

export function PendingCvEditor({
    initial,
    isNew,
}: {
    readonly initial: CvInput;
    readonly isNew: boolean;
}) {
    const form = useForm<CvInput>({ defaultValues: initial });
    return (
        <div className="flex flex-col gap-4">
            <CvDetailsPanel form={form} isLanguageFixed={!isNew}>
                <CvSectionOrder
                    onMove={() => undefined}
                    sections={initial.document.sections.map(({ title }) => ({
                        id: title,
                        title,
                    }))}
                />
            </CvDetailsPanel>
            <CvEditorActions cvId={isNew ? null : ''} isPending={false} />
        </div>
    );
}
