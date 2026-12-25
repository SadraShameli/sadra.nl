import { Locale } from '~/lib/i18n/Locale';
import { type CvSection, CvSectionKind } from '~/lib/schemas/resume';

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

export function defaultCvSections(locale: Locale): CvSection[] {
    const format = new ResumeFormat(locale);
    return DEFAULT_SECTIONS.map(({ id, kind }) =>
        createCvSection(kind, id, format.defaultSectionTitle(id)),
    );
}

export function defaultSectionTitlesIn(
    sections: readonly Pick<CvSection, 'title'>[],
    locale: Locale,
): string[] {
    const format = new ResumeFormat(locale);
    const defaultByTitle = new Map(
        Object.values(Locale).flatMap((candidate) => {
            const candidateFormat = new ResumeFormat(candidate);
            return Object.values(CvDefaultSection).map(
                (id) =>
                    [
                        comparable(candidateFormat.defaultSectionTitle(id)),
                        id,
                    ] as const,
            );
        }),
    );
    return sections.map(({ title }) => {
        const id = defaultByTitle.get(comparable(title));
        return id === undefined ? title : format.defaultSectionTitle(id);
    });
}

function comparable(title: string): string {
    return title.toLowerCase();
}
