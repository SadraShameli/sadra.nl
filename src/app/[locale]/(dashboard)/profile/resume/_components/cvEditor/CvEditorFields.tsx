'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFieldArray, type UseFormReturn, useWatch } from 'react-hook-form';

import { numberedItemLabel } from '~/app/[locale]/(dashboard)/profile/resume/_components/resumeEditorFormat';
import { useResumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/useResumeEditorFormat';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import {
    createCvSection,
    CvDefaultSection,
    type CvLanguageOption,
    ResumeFormat,
} from '~/lib/resume';
import {
    CV_SECTIONS_MAX,
    type CvInput,
    CvSectionKind,
} from '~/lib/schemas/resume';

import { CvDetailsPanel } from './CvDetailsPanel';
import { CvEntryList } from './CvEntryList';
import { CvLanguageList } from './CvLanguageList';
import { RemoveItemButton } from './CvListControls';
import { type CvSectionPath } from './cvPaths';
import { CvSectionOrder } from './CvSectionOrder';
import { CvSkillGroupList } from './CvSkillGroupList';
import { CvTextField } from './CvTextField';

const SECTION_OPTIONS = [
    { kind: CvSectionKind.Entries },
    {
        kind: CvSectionKind.Skills,
        title: CvDefaultSection.Skills,
    },
    {
        kind: CvSectionKind.Languages,
        title: CvDefaultSection.Languages,
    },
];

export function CvEditorFields({
    form,
    isLanguageFixed,
    languageOptions,
}: {
    form: UseFormReturn<CvInput>;
    isLanguageFixed: boolean;
    languageOptions: readonly CvLanguageOption[];
}) {
    const t = useTranslations('resume');
    const { format } = useResumeEditorFormat();
    const sections = useFieldArray({
        control: form.control,
        name: 'document.sections',
    });
    const titles = useWatch({
        compute: (values) => values.map(({ title }) => title),
        control: form.control,
        name: 'document.sections',
    });
    const panels = sections.fields.map(({ id, kind }, index) => {
        const title = titles[index]?.trim() ?? '';
        return {
            id,
            kind,
            title:
                title === ''
                    ? numberedItemLabel(t('editor.sections.section'), index)
                    : title,
        };
    });
    const presentKinds = new Set(sections.fields.map(({ kind }) => kind));

    return (
        <>
            <CvDetailsPanel form={form} isLanguageFixed={isLanguageFixed}>
                <CvSectionOrder onMove={sections.move} sections={panels} />
            </CvDetailsPanel>

            {panels.map(({ id, kind, title }, index) => {
                const path: CvSectionPath = `document.sections.${index}`;
                return (
                    <ToolPanel
                        actions={
                            <RemoveItemButton
                                label={title}
                                onRemove={() => sections.remove(index)}
                            />
                        }
                        key={id}
                        title={title}
                    >
                        <CvTextField
                            form={form}
                            label={t('editor.sections.title')}
                            name={`${path}.title`}
                        />
                        <CvSectionFields
                            form={form}
                            key={path}
                            kind={kind}
                            languageOptions={languageOptions}
                            path={path}
                        />
                    </ToolPanel>
                );
            })}

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        className="w-fit"
                        disabled={sections.fields.length >= CV_SECTIONS_MAX}
                        type="button"
                        variant="outline"
                    >
                        <Plus />
                        {t('editor.sections.add')}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    {SECTION_OPTIONS.filter(
                        ({ kind }) =>
                            kind === CvSectionKind.Entries ||
                            !presentKinds.has(kind),
                    ).map(({ kind, title }) => (
                        <DropdownMenuItem
                            key={kind}
                            onSelect={() => {
                                const sectionTitle =
                                    title === undefined
                                        ? ''
                                        : new ResumeFormat(
                                              form.getValues('locale'),
                                          ).defaultSectionTitle(title);
                                sections.append(
                                    createCvSection(
                                        kind,
                                        crypto.randomUUID(),
                                        sectionTitle,
                                    ),
                                    {
                                        shouldFocus: false,
                                    },
                                );
                            }}
                        >
                            {title === undefined
                                ? t('editor.sections.entries')
                                : format.defaultSectionTitle(title)}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}

function CvSectionFields({
    form,
    kind,
    languageOptions,
    path,
}: {
    form: UseFormReturn<CvInput>;
    kind: CvSectionKind;
    languageOptions: readonly CvLanguageOption[];
    path: CvSectionPath;
}) {
    switch (kind) {
        case CvSectionKind.Entries: {
            return <CvEntryList form={form} name={`${path}.entries`} />;
        }
        case CvSectionKind.Languages: {
            return (
                <CvLanguageList
                    form={form}
                    languageOptions={languageOptions}
                    path={path}
                />
            );
        }
        case CvSectionKind.Skills: {
            return <CvSkillGroupList form={form} path={path} />;
        }
    }
}
