export const resumeErrorMessages = {
    bulletRequired: 'Write this point or remove it',
    cvTitleRequired: 'Enter a title for the CV',
    entryTitleRequired: 'Enter a title for this item',
    groupNameRequired: 'Enter a name for this group',
    headlineRequired: 'Enter a headline',
    languageRequired: 'Pick a language',
    languageTaken:
        '{document, select, cv {CV} other {Cover letter}} already in {language, select, nl {Dutch} other {English}}',
    letterRequired: 'Write the letter',
    letterTitleRequired: 'Enter a title for the letter',
    letterTooLong: 'Keep the letter under {max, number} characters',
    levelRequired: 'Pick a level',
    linkNameRequired: 'Enter a name for this link',
    linkProtocol: 'Enter a link that starts with https:// or an email address',
    monthRequired: 'Pick a month',
    notFound:
        'This {document, select, cv {CV} other {cover letter}} was not found.',
    periodOrder: 'Choose an end after the start',
    sectionIdRequired:
        'This section could not be recognized. Remove it and add it again.',
    sectionIdUnique: 'A section is in the CV twice. Remove one of them.',
    sectionKindLimit:
        'Use at most one section with skills and one with languages',
    sectionTitleRequired: 'Enter a title for this section',
    skillNameRequired: 'Enter a name for this skill or remove it',
    skillRequired: 'Enter at least one skill',
    summaryTooLong: 'Keep the summary under {max, number} characters',
    yearMax: 'Enter a year up to {year}',
    yearMin: 'Enter a year from {year}',
    yearRequired: 'Enter a year',
    yearWhole: 'Enter a whole year',
} as const;
