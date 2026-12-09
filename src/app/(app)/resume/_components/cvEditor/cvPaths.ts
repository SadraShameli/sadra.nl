import { type CvEntry } from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

export type CvEntryListName = `${CvSectionPath}.entries`;

export type CvEntryPath = `${CvEntryListName}.${number}`;

export type CvRichTextPath = 'document.summary' | `${CvEntryPath}.summary`;

export type CvSectionPath = `document.sections.${number}`;

export type CvTagsPath =
    `${CvEntryPath}.skills` | `${CvSectionPath}.groups.${number}.items`;

export const EMPTY_CV_ENTRY: CvEntry = {
    clients: [],
    highlights: [],
    location: '',
    locationUrl: '',
    period: null,
    role: '',
    skills: [],
    summary: plainRichTextDocument(''),
    title: '',
    url: '',
};
