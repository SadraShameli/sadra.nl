import { type ResumeMessages } from './en';

export const dutchResumeMessages: ResumeMessages = {
    coverLetter: {
        title: 'Motivatiebrief',
    },
    cv: {
        clients: 'Selectie van opdrachtgevers:',
        languageLevels: {
            conversational: 'Conversatieniveau',
            elementary: 'Basiskennis',
            fluent: 'Vloeiend',
            native: 'Moedertaal',
            professional: 'Professionele beheersing',
        },
        location: '{city}, Nederland',
        period: '{start} - {end}',
        present: 'heden',
        sections: {
            education: 'Opleiding',
            experience: 'Werkervaring',
            languages: 'Talen',
            projects: 'Projecten',
            skills: 'Technische vaardigheden',
        },
        skills: 'Vaardigheden:',
    },
    documents: {
        'cover-letter': 'Motivatiebrief',
        cv: 'Curriculum vitae',
    },
    pdf: {
        documentTitle: '{author} - {document}',
        fileTitle: '{documentTitle} - {title}',
    },
};
