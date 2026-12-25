import { Geist, Geist_Mono, Newsreader } from 'next/font/google';

const geist = Geist({
    display: 'swap',
    subsets: ['latin'],
    variable: '--font-geist',
});

const geistMono = Geist_Mono({
    display: 'swap',
    subsets: ['latin'],
    variable: '--font-geist-mono',
});

const newsreader = Newsreader({
    axes: ['opsz'],
    display: 'swap',
    style: ['normal', 'italic'],
    subsets: ['latin'],
    variable: '--font-newsreader',
});

export { geist, geistMono, newsreader };
