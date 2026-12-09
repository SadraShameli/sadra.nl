'use client';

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
    const groups = useFieldArray({
        control: form.control,
        name: `${path}.groups`,
    });

    return (
        <CvSortableList
            addLabel="Add skill group"
            fields={groups.fields}
            itemNoun="Skill group"
            onAdd={() => groups.append({ items: [], label: '' })}
            onMove={groups.move}
            onRemove={groups.remove}
            renderItem={(_, index) => (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
                    <CvTextField
                        form={form}
                        label="Group"
                        name={`${path}.groups.${index}.label`}
                    />
                    <CvTagsField
                        form={form}
                        label="Skills"
                        name={`${path}.groups.${index}.items`}
                        placeholder="Add a skill and press Enter"
                    />
                </div>
            )}
            variant={CvSortableVariant.TitledCard}
        />
    );
}
