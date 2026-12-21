'use client';

import { CircleAlert, Pencil } from 'lucide-react';
import { useState } from 'react';
import {
    useFieldArray,
    type UseFormReturn,
    useFormState,
    useWatch,
} from 'react-hook-form';

import { numberedItemLabel } from '~/app/(app)/resume/_components/resumeEditorFormat';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import { FieldLegend, FieldSet } from '~/components/ui/field';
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

const BULLET_NOUN = 'Bullet';
const ENTRY_NOUN = 'Entry';

export function CvEntryList({
    form,
    name,
}: {
    form: UseFormReturn<CvInput>;
    name: CvEntryListName;
}) {
    const entries = useFieldArray({ control: form.control, name });
    const [editedIndex, setEditedIndex] = useState<null | number>(null);

    return (
        <>
            <CvSortableList
                addLabel="Add entry"
                fields={entries.fields}
                itemNoun={ENTRY_NOUN}
                onAdd={() => {
                    entries.append(EMPTY_CV_ENTRY, { shouldFocus: false });
                    setEditedIndex(entries.fields.length);
                }}
                onMove={entries.move}
                onRemove={entries.remove}
                renderItem={(_, index) => (
                    <EntryRow
                        fallback={numberedItemLabel(ENTRY_NOUN, index)}
                        form={form}
                        onEdit={() => setEditedIndex(index)}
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
                    <DialogContent className="md:max-w-3xl">
                        <DialogHeader>
                            <DialogTitle>
                                <EntryHeadingText
                                    fallback={numberedItemLabel(
                                        ENTRY_NOUN,
                                        editedIndex,
                                    )}
                                    form={form}
                                    path={`${name}.${editedIndex}`}
                                />
                            </DialogTitle>
                            <DialogDescription>
                                Changes stay in this CV until you press Save CV.
                            </DialogDescription>
                        </DialogHeader>
                        <EntryFields
                            form={form}
                            path={`${name}.${editedIndex}`}
                        />
                        <DialogFooter className="sticky -bottom-6 -mx-6 -mb-6 border-t border-border bg-card px-6 py-4">
                            <Button
                                onClick={() => setEditedIndex(null)}
                                type="button"
                            >
                                Done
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
    const clients = useFieldArray({
        control: form.control,
        name: `${path}.clients`,
    });

    return (
        <FieldSet className="min-w-0 gap-2">
            <FieldLegend variant="label">Clients</FieldLegend>
            <CvSortableList
                addLabel="Add client"
                fields={clients.fields}
                itemNoun="Client"
                onAdd={() => clients.append({ title: '', url: '' })}
                onMove={clients.move}
                onRemove={clients.remove}
                renderItem={(_, index) => (
                    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                        <CvTextField
                            form={form}
                            label="Name"
                            name={`${path}.clients.${index}.title`}
                        />
                        <CvTextField
                            form={form}
                            label="Website"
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

function EntryFields({
    form,
    path,
}: {
    form: UseFormReturn<CvInput>;
    path: CvEntryPath;
}) {
    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-4 md:grid-cols-2">
                <CvTextField form={form} label="Title" name={`${path}.title`} />
                <CvTextField form={form} label="Role" name={`${path}.role`} />
                <CvTextField
                    form={form}
                    label="Website"
                    name={`${path}.url`}
                    placeholder="https://"
                />
                <CvTextField
                    form={form}
                    label="City"
                    name={`${path}.location`}
                />
                <CvTextField
                    form={form}
                    label="City link"
                    name={`${path}.locationUrl`}
                    placeholder="https://"
                />
            </div>
            <CvPeriodField form={form} path={path} />
            <CvRichTextField
                form={form}
                label="Summary"
                name={`${path}.summary`}
            />
            <HighlightList form={form} path={path} />
            <CvTagsField
                form={form}
                label="Skills"
                name={`${path}.skills`}
                placeholder="Add a skill and press Enter"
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
    onEdit,
    path,
}: {
    fallback: string;
    form: UseFormReturn<CvInput>;
    onEdit: () => void;
    path: CvEntryPath;
}) {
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
                <span className="truncate font-medium">{heading}</span>
                {role !== '' && (
                    <span className="truncate text-sm text-ink-muted">
                        {role}
                    </span>
                )}
                {isInvalid && (
                    <span className="flex items-center gap-1 text-sm text-ink">
                        <CircleAlert aria-hidden className="size-3.5" />
                        Needs fixing
                    </span>
                )}
            </span>
            <Button
                aria-label={`Edit ${heading}`}
                className="shrink-0"
                onClick={onEdit}
                size="sm"
                type="button"
                variant="outline"
            >
                <Pencil />
                Edit
            </Button>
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
    const highlights = useFieldArray({
        control: form.control,
        name: `${path}.highlights`,
    });

    return (
        <FieldSet className="min-w-0 gap-2">
            <FieldLegend variant="label">Bullets</FieldLegend>
            <CvSortableList
                addLabel="Add bullet"
                fields={highlights.fields}
                itemNoun={BULLET_NOUN}
                onAdd={() => highlights.append({ text: '' })}
                onMove={highlights.move}
                onRemove={highlights.remove}
                renderItem={(_, index) => (
                    <CvTextField
                        form={form}
                        isLabelHidden
                        isMultiline
                        label={numberedItemLabel(BULLET_NOUN, index)}
                        name={`${path}.highlights.${index}.text`}
                    />
                )}
                variant={CvSortableVariant.Plain}
            />
        </FieldSet>
    );
}
