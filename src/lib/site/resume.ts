import 'server-only';

import { GITHUB_PROFILE_URL } from './content';

const linkedIn = {
    title: 'LinkedIn',
    url: 'https://linkedin.com/in/sadrashameli',
};

export const cvLinks = [
    { title: 'Portfolio', url: 'https://sadra.nl/#portfolio' },
    { title: 'GitHub', url: GITHUB_PROFILE_URL },
    linkedIn,
];

type ResumeContact = {
    links: ResumeLink[];
    location: string;
    phone: string;
};

type ResumeLink = { title: string; url: string };

export const resumeContent: ResumeContact = {
    links: [{ title: 'sadra.nl', url: 'https://sadra.nl' }, linkedIn],
    location: 'Rijswijk',
    phone: '+31 6 8515 6033',
};
