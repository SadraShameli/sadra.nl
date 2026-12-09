export const englishResumeMessages = {
    coverLetter: {
        title: 'Cover Letter',
    },
    cv: {
        clients: 'Agency clients:',
        languageLevels: {
            conversational: 'Conversational',
            elementary: 'Elementary proficiency',
            fluent: 'Fluent',
            native: 'Native speaker',
            professional: 'Professional proficiency',
        },
        period: '{start} - {end}',
        present: 'Present',
        sections: {
            education: 'Education',
            experience: 'Experience',
            languages: 'Languages',
            projects: 'Projects',
            skills: 'Technical Skills',
        },
        skills: 'Skills:',
    },
    documents: {
        'cover-letter': 'Cover letter',
        cv: 'CV',
    },
    pdf: {
        documentTitle: '{author} - {document}',
        fileTitle: '{documentTitle} - {title}',
    },
};

export type ResumeMessages = typeof englishResumeMessages;
