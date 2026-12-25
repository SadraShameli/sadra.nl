'use client';

import { CircleAlert, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import {
    useFieldArray,
    type UseFormReturn,
    useFormState,
    useWatch,
} from 'react-hook-form';

import { numberedItemLabel } from '~/app/[locale]/(dashboard)/profile/resume/_components/resumeEditorFormat';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import { FieldLegend, FieldRow, FieldSet } from '~/components/ui/field';
import { type CvInput } from '~/lib/schemas/resume';
import { cn } from '~/lib/utilities';

import {
    type CvEntryListName,
    type CvEntryPath,
    EMPTY_CV_ENTRY,
} from './cvPaths';
import { CvPeriodField } from './CvPeriodField';
import { CvRichTextField } from './CvRichTextField';
import {
    CV_CARD_HEADER_CLASS,
    CvSortableList,
    CvSortableVariant,
} from './CvSortableList';
import { CvTagsField } from './CvTagsField';
import { CvTextField } from './CvTextField';

export function CvEntryList({
    form,
    name,
}: {
    form: UseFormReturn<CvInput>;
    name: CvEntryListName;
}) {
    const t = useTranslations('resume.editor.entries');
    const entries = useFieldArray({ control: form.control, name });
    const [editedIndex, setEditedIndex] = useState<null | number>(null);

    return (
        <>
            <CvSortableList
                addLabel={t('add')}
                fields={entries.fields}
                itemNoun={t('entry')}
                onAdd={() => {
                    entries.append(EMPTY_CV_ENTRY, { shouldFocus: false });
                    setEditedIndex(entries.fields.length);
                }}
                onMove={entries.move}
                onRemove={(index) => {
                    const removed = form.getValues(`${name}.${index}`);
                    entries.remove(index);
                    return () =>
                        entries.insert(index, removed, { shouldFocus: false });
                }}
                renderActions={(index) => (
                    <EditEntryButton
                        fallback={numberedItemLabel(t('entry'), index)}
                        form={form}
                        onEdit={() => setEditedIndex(index)}
                        path={`${name}.${index}`}
                    />
                )}
                renderItem={(_, index) => (
                    <EntryRow
                        fallback={numberedItemLabel(t('entry'), index)}
                        form={form}
                        path={`${name}.${index}`}
                    />
                )}
                variant={CvSortableVariant.Card}
            />
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setEditedIndex(null);
                }}
                open={editedIndex !== null}
            >
                {editedIndex !== null && (
                    <DialogContent
                        className="md:max-w-3xl"
                        onInteractOutside={keepOpenForUndo}
                    >
                        <DialogHeader>
                            <DialogTitle>
                                <EntryHeadingText
                                    fallback={numberedItemLabel(
                                        t('entry'),
                                        editedIndex,
                                    )}
                                    form={form}
                                    path={`${name}.${editedIndex}`}
                                />
                            </DialogTitle>
                            <DialogDescription>
                                {t('dialogDescription')}
                            </DialogDescription>
                        </DialogHeader>
                        <EntryFields
                            form={form}
                            path={`${name}.${editedIndex}`}
                        />
                        <DialogFooter>
                            <Button
                                onClick={() => setEditedIndex(null)}
                                type="button"
                            >
                                {t('done')}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                )}
            </Dialog>
        </>
    );
}

function ClientList({
    form,
    path,
}: {
    form: UseFormReturn<CvInput>;
    path: CvEntryPath;
}) {
    const t = useTranslations('resume.editor.entries');
    const clients = useFieldArray({
        control: form.control,
        name: `${path}.clients`,
    });

    return (
        <FieldSet className="min-w-0 gap-2">
            <FieldLegend variant="label">{t('clients')}</FieldLegend>
            <CvSortableList
                addLabel={t('addClient')}
                fields={clients.fields}
                itemNoun={t('client')}
                onAdd={() => clients.append({ title: '', url: '' })}
                onMove={clients.move}
                onRemove={(index) => {
                    const removed = form.getValues(`${path}.clients.${index}`);
                    clients.remove(index);
                    return () =>
                        clients.insert(index, removed, { shouldFocus: false });
                }}
                renderItem={(_, index) => (
                    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                        <CvTextField
                            form={form}
                            label={t('clientName')}
                            name={`${path}.clients.${index}.title`}
                        />
                        <CvTextField
                            form={form}
                            label={t('website')}
                            name={`${path}.clients.${index}.url`}
                            placeholder="https://"
                        />
                    </div>
                )}
                variant={CvSortableVariant.Card}
            />
        </FieldSet>
    );
}

function EditEntryButton({
    fallback,
    form,
    onEdit,
    path,
}: {
    fallback: string;
    form: UseFormReturn<CvInput>;
    onEdit: () => void;
    path: CvEntryPath;
}) {
    const t = useTranslations('resume.editor.entries');
    const title = useWatch({ control: form.control, name: `${path}.title` });
    return (
        <Button
            aria-label={t('editEntry', {
                title: entryHeading(title, fallback),
            })}
            onClick={onEdit}
            size="sm"
            type="button"
            variant="outline"
        >
            <Pencil />
            {t('edit')}
        </Button>
    );
}

function EntryFields({
    form,
    path,
}: {
    form: UseFormReturn<CvInput>;
    path: CvEntryPath;
}) {
    const t = useTranslations('resume.editor');
    return (
        <div className="flex flex-col gap-5">
            <FieldRow>
                <CvTextField
                    form={form}
                    label={t('entries.title')}
                    name={`${path}.title`}
                />
                <CvTextField
                    form={form}
                    label={t('entries.role')}
                    name={`${path}.role`}
                />
            </FieldRow>
            <FieldRow columns={3}>
                <CvTextField
                    form={form}
                    label={t('entries.website')}
                    name={`${path}.url`}
                    placeholder="https://"
                />
                <CvTextField
                    form={form}
                    label={t('entries.city')}
                    name={`${path}.location`}
                />
                <CvTextField
                    form={form}
                    label={t('entries.cityLink')}
                    name={`${path}.locationUrl`}
                    placeholder="https://"
                />
            </FieldRow>
            <CvPeriodField form={form} path={path} />
            <CvRichTextField
                form={form}
                label={t('entries.summary')}
                name={`${path}.summary`}
            />
            <HighlightList form={form} path={path} />
            <CvTagsField
                form={form}
                label={t('skills.skills')}
                name={`${path}.skills`}
                placeholder={t('skills.itemPlaceholder')}
            />
            <ClientList form={form} path={path} />
        </div>
    );
}

function entryHeading(title: string, fallback: string): string {
    return title === '' ? fallback : title;
}

function EntryHeadingText({
    fallback,
    form,
    path,
}: {
    fallback: string;
    form: UseFormReturn<CvInput>;
    path: CvEntryPath;
}) {
    const title = useWatch({ control: form.control, name: `${path}.title` });
    return entryHeading(title, fallback);
}

function EntryRow({
    fallback,
    form,
    path,
}: {
    fallback: string;
    form: UseFormReturn<CvInput>;
    path: CvEntryPath;
}) {
    const t = useTranslations('resume.editor.entries');
    const [title, role] = useWatch({
        control: form.control,
        name: [`${path}.title`, `${path}.role`],
    });
    const heading = entryHeading(title, fallback);
    const formState = useFormState({ control: form.control, name: path });
    const isInvalid = form.getFieldState(path, formState).invalid;

    return (
        <div
            className={cn(
                'flex min-w-0 items-center gap-3',
                CV_CARD_HEADER_CLASS,
            )}
        >
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium wrap-anywhere">{heading}</span>
                {role !== '' && (
                    <span className="text-sm wrap-anywhere text-ink-muted">
                        {role}
                    </span>
                )}
                {isInvalid && (
                    <span className="flex items-center gap-1 text-sm text-ink">
                        <CircleAlert aria-hidden className="size-3.5" />
                        {t('needsFixing')}
                    </span>
                )}
            </span>
        </div>
    );
}

function HighlightList({
    form,
    path,
}: {
    form: UseFormReturn<CvInput>;
    path: CvEntryPath;
}) {
    const t = useTranslations('resume.editor.entries');
    const highlights = useFieldArray({
        control: form.control,
        name: `${path}.highlights`,
    });

    return (
        <FieldSet className="min-w-0 gap-2">
            <FieldLegend variant="label">{t('bullets')}</FieldLegend>
            <CvSortableList
                addLabel={t('addBullet')}
                fields={highlights.fields}
                itemNoun={t('bullet')}
                onAdd={() => highlights.append({ text: '' })}
                onMove={highlights.move}
                onRemove={(index) => {
                    const removed = form.getValues(
                        `${path}.highlights.${index}`,
                    );
                    highlights.remove(index);
                    return () =>
                        highlights.insert(index, removed, {
                            shouldFocus: false,
                        });
                }}
                renderItem={(_, index) => (
                    <CvTextField
                        form={form}
                        isLabelHidden
                        isMultiline
                        label={numberedItemLabel(t('bullet'), index)}
                        name={`${path}.highlights.${index}.text`}
                    />
                )}
                variant={CvSortableVariant.Plain}
            />
        </FieldSet>
    );
}

function keepOpenForUndo(event: Event & { target: EventTarget | null }) {
    if (
        event.target instanceof Element &&
        event.target.closest('[data-sonner-toaster]') !== null
    )
        event.preventDefault();
}
