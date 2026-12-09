import {
    type CvSection,
    CvSectionKind,
    ResumeLocale,
} from '~/lib/schemas/resume';

import { CvDefaultSection, ResumeFormat } from './ResumeFormat';

const DEFAULT_SECTIONS = [
    { id: CvDefaultSection.Experience, kind: CvSectionKind.Entries },
    { id: CvDefaultSection.Projects, kind: CvSectionKind.Entries },
    { id: CvDefaultSection.Skills, kind: CvSectionKind.Skills },
    { id: CvDefaultSection.Languages, kind: CvSectionKind.Languages },
    { id: CvDefaultSection.Education, kind: CvSectionKind.Entries },
];

export function createCvSection(
    kind: CvSectionKind,
    id: string,
    title: string,
): CvSection {
    switch (kind) {
        case CvSectionKind.Entries: {
            return { entries: [], id, kind, title };
        }
        case CvSectionKind.Languages: {
            return { id, kind, languages: [], title };
        }
        case CvSectionKind.Skills: {
            return { groups: [], id, kind, title };
        }
    }
}

export function defaultCvSections(locale: ResumeLocale): CvSection[] {
    const format = new ResumeFormat(locale);
    return DEFAULT_SECTIONS.map(({ id, kind }) =>
        createCvSection(kind, id, format.defaultSectionTitle(id)),
    );
}

export function defaultSectionTitlesIn(
    sections: readonly Pick<CvSection, 'title'>[],
    locale: ResumeLocale,
): string[] {
    const format = new ResumeFormat(locale);
    const defaultByTitle = new Map(
        Object.values(ResumeLocale).flatMap((candidate) => {
            const candidateFormat = new ResumeFormat(candidate);
            return Object.values(CvDefaultSection).map(
                (id) => [candidateFormat.defaultSectionTitle(id), id] as const,
            );
        }),
    );
    return sections.map(({ title }) => {
        const id = defaultByTitle.get(title);
        return id === undefined ? title : format.defaultSectionTitle(id);
    });
}
