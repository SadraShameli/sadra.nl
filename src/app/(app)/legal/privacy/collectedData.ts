import {
    AtSign,
    Bug,
    ChartColumn,
    Dumbbell,
    Gauge,
    KeyRound,
    Mail,
    NotebookPen,
    Radio,
    UserRound,
    Wallet,
} from 'lucide-react';

import { type CoinListItem } from '~/app/(app)/legal/_components/CoinList';

export const COLLECTED_DATA: readonly CoinListItem[] = [
    {
        icon: UserRound,
        name: 'Account data',
        text: 'Email address, display name, and a hashed password if you sign up with credentials.',
    },
    {
        icon: AtSign,
        name: 'Google and GitHub sign-in',
        text: 'If you use one of these, we store the name, email address, profile picture link, account ID and sign-in tokens they give us.',
    },
    {
        icon: KeyRound,
        name: 'Session data',
        text: 'An opaque session token, your IP address and user-agent, used to keep you signed in and to let you see and revoke your active sessions.',
    },
    {
        icon: NotebookPen,
        name: 'Trading journal',
        text: 'The trade plans, assessments and pre-market checklists you create.',
    },
    {
        icon: Wallet,
        name: 'Prop accounts',
        text: 'The prop firm accounts, balances, payouts, fees, notes and scenarios you save in the prop calculator.',
    },
    {
        icon: Dumbbell,
        name: 'Lifting log',
        text: 'The workouts, routines, programs, records, goals and body measurements, such as weight and body fat, you save in the lifting tracker.',
    },
    {
        icon: Radio,
        name: 'Sensor Hub',
        text: 'IoT devices submit sensor readings and audio recordings, some of them made at home. These are public: anyone can view the readings and play the recordings on this site.',
    },
    {
        icon: Mail,
        name: 'Contact messages',
        text: 'The name, email address and message you send through the contact form, together with your IP address. They reach us by email and are not saved in the database.',
    },
    {
        icon: Gauge,
        name: 'Request limits',
        text: 'To stop abuse, we count requests per IP address, account, session or email address. Sessions and email addresses are stored as a hash.',
    },
    {
        icon: ChartColumn,
        name: 'Analytics',
        text: 'Page views and performance measurements via Vercel Analytics and Speed Insights.',
    },
    {
        icon: Bug,
        name: 'Error reports and logs',
        text: 'When something breaks, a report goes to Sentry with the error, the page, your browser, and possibly your IP address and account ID. Sentry also gets timings of a sample of visits. Our server logs note errors, sign-ins and account changes with your account ID.',
    },
];
