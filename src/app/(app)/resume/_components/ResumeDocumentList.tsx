'use client';

import { Copy, Download, FileText, Languages } from 'lucide-react';
import { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';

import { FormDialog } from '~/components/FormDialog';
import { FormSelectField } from '~/components/FormFields';
import {
    deleteRowAction,
    downloadRowAction,
    newTabRowAction,
    type RowAction,
    RowActionKind,
    RowActionsMenu,
    type RowSelectAction,
} from '~/components/RowActionsMenu';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemSeparator,
    ItemTitle,
} from '~/components/ui/item';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { missingLocales } from '~/lib/resume';
import { schemaResolver } from '~/lib/schemaResolver';
import { ResumeLocale, resumeTranslateSchema } from '~/lib/schemas/resume';
import { routes, withQuery } from '~/lib/site/routes';
import { parseEnum } from '~/lib/utilities';

import {
    RESUME_EDITOR_FORMAT,
    RESUME_LOCALE_OPTIONS,
} from './resumeEditorFormat';

export enum ResumePdfParameter {
    CoverLetter = 'letter',
    Cv = 'cv',
}

export interface ResumeDocumentItem {
    readonly actionsOf: (row: ResumeDocumentRowActions) => readonly RowAction[];
    readonly id: string;
    readonly isPending: boolean;
    readonly versions: readonly ResumeDocumentVersion[];
}

export interface ResumeDocumentRowActions {
    readonly languageAddition: null | RowSelectAction;
    readonly version: ResumeDocumentVersion;
    readonly versions: readonly ResumeDocumentVersion[];
}

export interface ResumeDocumentVersion {
    readonly id: string;
    readonly isReadable: boolean;
    readonly locale: ResumeLocale;
    readonly subtitle: null | string;
    readonly title: string;
}

interface LanguageAdditionRequest {
    readonly locales: readonly ResumeLocale[];
    readonly version: ResumeDocumentVersion;
}

const LOCALE_ORDER = RESUME_LOCALE_OPTIONS.map(({ value }) => value);

const languageAdditionSchema = resumeTranslateSchema.pick({ locale: true });

export function deleteDocumentRowActions({
    noun,
    onDelete,
    onDeleteLanguage,
    version,
    versions,
}: {
    noun: string;
    onDelete: () => void;
    onDeleteLanguage: () => void;
    version: ResumeDocumentVersion;
    versions: readonly ResumeDocumentVersion[];
}): RowSelectAction[] {
    const wholeDocument = deleteRowAction({
        description:
            versions.length > 1
                ? `Every language version of this ${noun} is removed for good.`
                : `The ${noun} is removed for good.`,
        onDelete,
        title: `Delete ${version.title}?`,
    });
    if (versions.length === 1) return [wholeDocument];
    const language = RESUME_EDITOR_FORMAT.languageName(version.locale);
    return [
        {
            ...deleteRowAction({
                description: `Only the ${language} version is removed; the other languages stay.`,
                onDelete: onDeleteLanguage,
                title: `Delete the ${language} version of ${version.title}?`,
            }),
            label: `Delete ${language} version`,
        },
        wholeDocument,
    ];
}

export function duplicateRowAction({
    isDisabled,
    onDuplicate,
}: {
    isDisabled: boolean;
    onDuplicate: () => void;
}): RowSelectAction {
    return {
        icon: Copy,
        isDisabled,
        kind: RowActionKind.Select,
        label: 'Duplicate',
        onSelect: onDuplicate,
    };
}

export function ResumeDocumentList({
    emptyTitle,
    isAddingLanguage,
    isLoading,
    items,
    locale,
    onAddLanguage,
    parameter,
    resumeName,
}: {
    emptyTitle: string;
    isAddingLanguage: boolean;
    isLoading: boolean;
    items: readonly ResumeDocumentItem[];
    locale: ResumeLocale;
    onAddLanguage: (versionId: string, locale: ResumeLocale) => void;
    parameter: ResumePdfParameter;
    resumeName: string;
}) {
    const [addition, setAddition] = useState<LanguageAdditionRequest | null>(
        null,
    );
    if (items.length === 0) {
        return (
            <EmptyState
                icon={FileText}
                title={isLoading ? 'Loading…' : emptyTitle}
            />
        );
    }

    return (
        <ItemGroup>
            {items.map((item, index) => (
                <Fragment key={item.id}>
                    {index > 0 && <ItemSeparator />}
                    <ResumeDocumentRow
                        isAddingLanguage={isAddingLanguage}
                        item={item}
                        locale={locale}
                        onAddLanguage={setAddition}
                        parameter={parameter}
                        resumeName={resumeName}
                    />
                </Fragment>
            ))}
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setAddition(null);
                }}
                open={addition !== null}
            >
                {addition !== null && (
                    <LanguageAdditionForm
                        addition={addition}
                        onCancel={() => setAddition(null)}
                        onSubmit={(addedLocale) => {
                            onAddLanguage(addition.version.id, addedLocale);
                            setAddition(null);
                        }}
                    />
                )}
            </Dialog>
        </ItemGroup>
    );
}

export function ResumeLocaleSelect({
    onValueChange,
    value,
}: {
    onValueChange: (locale: ResumeLocale) => void;
    value: ResumeLocale;
}) {
    return (
        <ToolbarSelect
            className="min-w-0"
            label="Language"
            onValueChange={(selected) => {
                const locale = parseEnum(ResumeLocale, selected);
                if (locale !== null) onValueChange(locale);
            }}
            options={RESUME_LOCALE_OPTIONS}
            value={value}
        />
    );
}

function LanguageAdditionForm({
    addition: { locales, version },
    onCancel,
    onSubmit,
}: {
    addition: LanguageAdditionRequest;
    onCancel: () => void;
    onSubmit: (locale: ResumeLocale) => void;
}) {
    const [firstLocale = ResumeLocale.English] = locales;
    const form = useForm({
        defaultValues: { locale: firstLocale },
        resolver: schemaResolver(languageAdditionSchema),
    });
    const language = RESUME_EDITOR_FORMAT.languageName(version.locale);

    return (
        <FormDialog
            description={`It starts as a copy of the ${language} version, ready to translate.`}
            form={form}
            onCancel={onCancel}
            onSubmit={({ locale }) => onSubmit(locale)}
            pending={false}
            submitLabel="Add language"
            title={`Add a language to ${version.title}`}
        >
            <FormSelectField
                control={form.control}
                keyOf={(locale) => locale}
                label="Language"
                name="locale"
                options={RESUME_LOCALE_OPTIONS.filter(({ value }) =>
                    locales.includes(value),
                )}
            />
        </FormDialog>
    );
}

function ResumeDocumentRow({
    isAddingLanguage,
    item,
    locale,
    onAddLanguage,
    parameter,
    resumeName,
}: {
    isAddingLanguage: boolean;
    item: ResumeDocumentItem;
    locale: ResumeLocale;
    onAddLanguage: (addition: LanguageAdditionRequest) => void;
    parameter: ResumePdfParameter;
    resumeName: string;
}) {
    const versions = item.versions.toSorted(
        (a, b) =>
            LOCALE_ORDER.indexOf(a.locale) - LOCALE_ORDER.indexOf(b.locale),
    );
    const version =
        versions.find((candidate) => candidate.locale === locale) ??
        versions[0];
    if (version === undefined) return null;
    const basePath = routes.resume.pdf(resumeName);
    const locales = missingLocales(versions, LOCALE_ORDER);
    const languageAddition: null | RowSelectAction =
        locales.length === 0 || !version.isReadable
            ? null
            : {
                  icon: Languages,
                  isDisabled: isAddingLanguage,
                  kind: RowActionKind.Select,
                  label: 'Add language',
                  onSelect: () => onAddLanguage({ locales, version }),
              };

    return (
        <Item className="px-0 py-4 first:pt-0 last:pb-0" role="listitem">
            <ItemContent className="min-w-0 basis-56">
                <ItemTitle className="text-base">
                    <span className="min-w-0 wrap-break-word">
                        {version.title}
                    </span>
                </ItemTitle>
                {!version.isReadable && (
                    <ItemDescription>
                        The stored text could not be read
                    </ItemDescription>
                )}
                {version.subtitle !== null && (
                    <ItemDescription>{version.subtitle}</ItemDescription>
                )}
                {version.locale !== locale && (
                    <ItemDescription>
                        {`No ${RESUME_EDITOR_FORMAT.languageName(locale)} version yet, showing ${RESUME_EDITOR_FORMAT.languageName(version.locale)}`}
                    </ItemDescription>
                )}
            </ItemContent>
            <ItemActions>
                <RowActionsMenu
                    actions={[
                        ...(version.isReadable
                            ? [
                                  newTabRowAction({
                                      href: withQuery(basePath, {
                                          [parameter]: version.id,
                                      }),
                                      icon: FileText,
                                      label: 'View PDF',
                                  }),
                                  downloadRowAction({
                                      href: withQuery(basePath, {
                                          download: '1',
                                          [parameter]: version.id,
                                      }),
                                      icon: Download,
                                      label: 'Download PDF',
                                  }),
                              ]
                            : []),
                        ...item.actionsOf({
                            languageAddition,
                            version,
                            versions,
                        }),
                    ]}
                    isPending={item.isPending}
                    label={version.title}
                />
            </ItemActions>
        </Item>
    );
}
