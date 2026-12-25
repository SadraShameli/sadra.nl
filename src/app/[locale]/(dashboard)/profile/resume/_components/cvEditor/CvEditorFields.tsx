'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFieldArray, type UseFormReturn, useWatch } from 'react-hook-form';

import { numberedItemLabel } from '~/app/[locale]/(dashboard)/profile/resume/_components/resumeEditorFormat';
import { useResumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/useResumeEditorFormat';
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
import { type CvSectionPath } from './cvPaths';
import { CvSectionOrder } from './CvSectionOrder';
import { CvSectionPanel } from './CvSectionPanel';
import { CvSkillGroupList } from './CvSkillGroupList';

interface SectionOption {
    readonly kind: CvSectionKind;
    readonly title?: CvDefaultSection;
}

const ENTRIES_OPTION: SectionOption = { kind: CvSectionKind.Entries };

const SINGLE_OPTIONS: readonly SectionOption[] = [
    { kind: CvSectionKind.Skills, title: CvDefaultSection.Skills },
    { kind: CvSectionKind.Languages, title: CvDefaultSection.Languages },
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
    const otherOptions = SINGLE_OPTIONS.filter(
        ({ kind }) => !presentKinds.has(kind),
    );
    const isFull = sections.fields.length >= CV_SECTIONS_MAX;
    const addSection = ({ kind, title }: SectionOption) => {
        const sectionTitle =
            title === undefined
                ? ''
                : new ResumeFormat(
                      form.getValues('locale'),
                  ).defaultSectionTitle(title);
        sections.append(
            createCvSection(kind, crypto.randomUUID(), sectionTitle),
            { shouldFocus: false },
        );
    };

    return (
        <>
            <CvDetailsPanel form={form} isLanguageFixed={isLanguageFixed}>
                <CvSectionOrder onMove={sections.move} sections={panels} />
            </CvDetailsPanel>

            {panels.map(({ id, kind, title }, index) => {
                const path: CvSectionPath = `document.sections.${index}`;
                return (
                    <CvSectionPanel
                        form={form}
                        key={id}
                        onRemove={() => {
                            const removed = form.getValues(path);
                            sections.remove(index);
                            return () =>
                                sections.insert(index, removed, {
                                    shouldFocus: false,
                                });
                        }}
                        path={path}
                        title={title}
                    >
                        <CvSectionFields
                            form={form}
                            key={path}
                            kind={kind}
                            languageOptions={languageOptions}
                            path={path}
                        />
                    </CvSectionPanel>
                );
            })}

            {otherOptions.length === 0 ? (
                <Button
                    className="w-fit"
                    disabled={isFull}
                    onClick={() => addSection(ENTRIES_OPTION)}
                    type="button"
                    variant="outline"
                >
                    <Plus />
                    {t('editor.sections.add')}
                </Button>
            ) : (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            className="w-fit"
                            disabled={isFull}
                            type="button"
                            variant="outline"
                        >
                            <Plus />
                            {t('editor.sections.add')}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        {[ENTRIES_OPTION, ...otherOptions].map((option) => (
                            <DropdownMenuItem
                                key={option.kind}
                                onSelect={() => addSection(option)}
                            >
                                {option.title === undefined
                                    ? t('editor.sections.entries')
                                    : format.defaultSectionTitle(option.title)}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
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
