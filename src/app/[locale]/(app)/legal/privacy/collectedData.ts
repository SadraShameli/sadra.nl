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

export const COLLECTED_DATA = [
    { icon: UserRound, id: 'account' },
    { icon: AtSign, id: 'oauth' },
    { icon: KeyRound, id: 'session' },
    { icon: NotebookPen, id: 'tradingJournal' },
    { icon: Wallet, id: 'propAccounts' },
    { icon: Dumbbell, id: 'lifting' },
    { icon: Radio, id: 'sensorHub' },
    { icon: Mail, id: 'contactMessages' },
    { icon: Gauge, id: 'requestLimits' },
    { icon: ChartColumn, id: 'analytics' },
    { icon: Bug, id: 'errorReports' },
] as const;
