'use client';

import {
    Copy,
    Download,
    FileText,
    Languages,
    MoreHorizontal,
} from 'lucide-react';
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
import { Button } from '~/components/ui/button';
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
import { SkeletonText } from '~/components/ui/skeleton';
import { Locale } from '~/lib/i18n/Locale';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { missingLocales, type ResumePdfKind } from '~/lib/resume';
import { schemaResolver } from '~/lib/schemaResolver';
import { resumeTranslateSchema } from '~/lib/schemas/resume';
import { routes, withQuery } from '~/lib/site/routes';

import { resumeEditorFormat } from './resumeEditorFormat';
import { useResumeEditorFormat } from './useResumeEditorFormat';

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
    readonly locale: Locale;
    readonly subtitle: null | string;
    readonly title: string;
}

interface LanguageAdditionRequest {
    readonly locales: readonly Locale[];
    readonly version: ResumeDocumentVersion;
}

const PENDING_TITLE_WIDTHS = ['w-64', 'w-48', 'w-56'] as const;

const languageAdditionSchema = resumeTranslateSchema.pick({ locale: true });

export function deleteDocumentRowActions(
    { format, t }: TextContext<'resume'>,
    {
        kind,
        onDelete,
        onDeleteLanguage,
        version,
        versions,
    }: {
        kind: ResumePdfKind;
        onDelete: () => void;
        onDeleteLanguage: () => void;
        version: ResumeDocumentVersion;
        versions: readonly ResumeDocumentVersion[];
    },
): RowSelectAction[] {
    if (versions.length === 1) {
        return [
            deleteRowAction({
                description: t(`documents.delete.${kind}.only`),
                onDelete,
                title: t('documents.deleteTitle', { title: version.title }),
            }),
        ];
    }
    const language = resumeEditorFormat(format.locale).format.languageName(
        version.locale,
    );
    return [
        {
            ...deleteRowAction({
                description: t('documents.deleteLanguageDescription', {
                    language,
                }),
                onDelete: onDeleteLanguage,
                title: t('documents.deleteLanguageTitle', {
                    language,
                    title: version.title,
                }),
            }),
            label: t('documents.deleteLanguage', { language }),
        },
        {
            ...deleteRowAction({
                description: t(`documents.delete.${kind}.every`),
                onDelete,
                title: t('documents.deleteEveryTitle', {
                    title: version.title,
                }),
            }),
            label: t('documents.deleteEvery'),
        },
    ];
}

export function duplicateRowAction(
    { t }: TextContext<'resume'>,
    {
        isDisabled,
        onDuplicate,
    }: {
        isDisabled: boolean;
        onDuplicate: () => void;
    },
): RowSelectAction {
    return {
        icon: Copy,
        isDisabled,
        kind: RowActionKind.Select,
        label: t('documents.duplicate'),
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
    locale: Locale;
    onAddLanguage: (versionId: string, locale: Locale) => void;
    parameter: ResumePdfParameter;
    resumeName: string;
}) {
    const [addition, setAddition] = useState<LanguageAdditionRequest | null>(
        null,
    );
    if (isLoading) return <PendingDocuments />;
    if (items.length === 0) {
        return <EmptyState icon={FileText} title={emptyTitle} />;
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

function LanguageAdditionForm({
    addition: { locales, version },
    onCancel,
    onSubmit,
}: {
    addition: LanguageAdditionRequest;
    onCancel: () => void;
    onSubmit: (locale: Locale) => void;
}) {
    const { t } = useText('resume');
    const { format, localeOptions } = useResumeEditorFormat();
    const [firstLocale = Locale.English] = locales;
    const form = useForm({
        defaultValues: { locale: firstLocale },
        resolver: schemaResolver(languageAdditionSchema),
    });
    const language = format.languageName(version.locale);

    return (
        <FormDialog
            description={t('documents.addLanguageDescription', { language })}
            form={form}
            onCancel={onCancel}
            onSubmit={({ locale }) => onSubmit(locale)}
            pending={false}
            submitLabel={t('documents.addLanguage')}
            title={t('documents.addLanguageTitle', { title: version.title })}
        >
            <FormSelectField
                control={form.control}
                keyOf={(locale) => locale}
                label={t('documents.language')}
                name="locale"
                options={localeOptions.filter(({ value }) =>
                    locales.includes(value),
                )}
            />
        </FormDialog>
    );
}

function PendingDocuments() {
    const { t } = useText('resume');
    return (
        <>
            <span className="sr-only" role="status">
                {t('documents.loading')}
            </span>
            <ItemGroup aria-busy="true">
                {PENDING_TITLE_WIDTHS.map((width, index) => (
                    <Fragment key={width}>
                        {index > 0 && <ItemSeparator />}
                        <Item
                            className="border-0 px-0 py-4 first:pt-0 last:pb-0"
                            role="listitem"
                        >
                            <ItemContent className="min-w-0 basis-56">
                                <ItemTitle className="text-base">
                                    <span>
                                        <SkeletonText className={width} />
                                    </span>
                                </ItemTitle>
                                <ItemDescription>
                                    <SkeletonText className="w-24" />
                                </ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Button
                                    aria-hidden
                                    inert
                                    size="icon-sm"
                                    type="button"
                                    variant="ghost"
                                >
                                    <MoreHorizontal />
                                </Button>
                            </ItemActions>
                        </Item>
                    </Fragment>
                ))}
            </ItemGroup>
        </>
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
    locale: Locale;
    onAddLanguage: (addition: LanguageAdditionRequest) => void;
    parameter: ResumePdfParameter;
    resumeName: string;
}) {
    const { t } = useText('resume');
    const { format, localeOptions } = useResumeEditorFormat();
    const localeOrder = localeOptions.map(({ value }) => value);
    const versions = item.versions.toSorted(
        (a, b) => localeOrder.indexOf(a.locale) - localeOrder.indexOf(b.locale),
    );
    const version =
        versions.find((candidate) => candidate.locale === locale) ??
        versions[0];
    if (version === undefined) return null;
    const basePath = routes.resume.pdf(resumeName);
    const locales = missingLocales(versions, localeOrder);
    const languageAddition: null | RowSelectAction =
        locales.length === 0 || !version.isReadable
            ? null
            : {
                  icon: Languages,
                  isDisabled: isAddingLanguage,
                  kind: RowActionKind.Select,
                  label: t('documents.addLanguage'),
                  onSelect: () => onAddLanguage({ locales, version }),
              };

    return (
        <Item
            className="border-0 px-0 py-4 first:pt-0 last:pb-0"
            role="listitem"
        >
            <ItemContent className="min-w-0 basis-56">
                <ItemTitle className="text-base">
                    <span className="min-w-0 wrap-break-word">
                        {version.title}
                    </span>
                </ItemTitle>
                {!version.isReadable && (
                    <ItemDescription>
                        {t('documents.unreadable')}
                    </ItemDescription>
                )}
                {version.subtitle !== null && (
                    <ItemDescription>{version.subtitle}</ItemDescription>
                )}
                {version.locale !== locale && (
                    <ItemDescription>
                        {t('documents.missingVersion', {
                            language: format.languageName(locale),
                            shown: format.languageName(version.locale),
                        })}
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
                                      label: t('documents.viewPdf'),
                                  }),
                                  downloadRowAction({
                                      href: withQuery(basePath, {
                                          download: '1',
                                          [parameter]: version.id,
                                      }),
                                      icon: Download,
                                      label: t('documents.downloadPdf'),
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
