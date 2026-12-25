import {
    ArrowLeftRight,
    BicepsFlexed,
    CalendarCheck,
    ClipboardList,
    Copy,
    Dumbbell,
    Layers,
    ListChecks,
    type LucideIcon,
    Trophy,
    Wallet,
} from 'lucide-react';

export enum Thing {
    Account = 'account',
    CopyGroup = 'copyGroup',
    Exercise = 'exercise',
    PersonalRecord = 'personalRecord',
    Round = 'round',
    Routine = 'routine',
    Trade = 'trade',
    Transfer = 'transfer',
    WeeklyReview = 'weeklyReview',
    Workout = 'workout',
}

export const THING_ICON: Readonly<Record<Thing, LucideIcon>> = {
    [Thing.Account]: Wallet,
    [Thing.CopyGroup]: Copy,
    [Thing.Exercise]: BicepsFlexed,
    [Thing.PersonalRecord]: Trophy,
    [Thing.Round]: Layers,
    [Thing.Routine]: ClipboardList,
    [Thing.Trade]: ListChecks,
    [Thing.Transfer]: ArrowLeftRight,
    [Thing.WeeklyReview]: CalendarCheck,
    [Thing.Workout]: Dumbbell,
};
