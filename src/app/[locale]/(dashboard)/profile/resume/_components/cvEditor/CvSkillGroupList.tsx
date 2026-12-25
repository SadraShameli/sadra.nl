'use client';

import { useTranslations } from 'next-intl';
import { useFieldArray, type UseFormReturn } from 'react-hook-form';

import { type CvInput } from '~/lib/schemas/resume';

import { type CvSectionPath } from './cvPaths';
import { CvSortableList, CvSortableVariant } from './CvSortableList';
import { CvTagsField } from './CvTagsField';
import { CvTextField } from './CvTextField';

export function CvSkillGroupList({
    form,
    path,
}: {
    form: UseFormReturn<CvInput>;
    path: CvSectionPath;
}) {
    const t = useTranslations('resume.editor.skills');
    const groups = useFieldArray({
        control: form.control,
        name: `${path}.groups`,
    });

    return (
        <CvSortableList
            addLabel={t('addGroup')}
            fields={groups.fields}
            itemNoun={t('skillGroup')}
            onAdd={() => groups.append({ items: [], label: '' })}
            onMove={groups.move}
            onRemove={(index) => {
                const removed = form.getValues(`${path}.groups.${index}`);
                groups.remove(index);
                return () =>
                    groups.insert(index, removed, { shouldFocus: false });
            }}
            renderItem={(_, index) => (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
                    <CvTextField
                        form={form}
                        label={t('group')}
                        name={`${path}.groups.${index}.label`}
                    />
                    <CvTagsField
                        form={form}
                        label={t('skills')}
                        name={`${path}.groups.${index}.items`}
                        placeholder={t('itemPlaceholder')}
                    />
                </div>
            )}
            variant={CvSortableVariant.TitledCard}
        />
    );
}
