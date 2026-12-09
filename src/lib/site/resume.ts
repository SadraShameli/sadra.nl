import 'server-only';

type ResumeContact = {
    links: ResumeLink[];
    location: string;
    phone: string;
};

type ResumeLink = { title: string; url: string };

export const resumeContent: ResumeContact = {
    links: [
        { title: 'sadra.nl', url: 'https://sadra.nl' },
        { title: 'LinkedIn', url: 'https://linkedin.com/in/sadrashameli' },
    ],
    location: 'Rijswijk',
    phone: '+31 6 8515 6033',
};
