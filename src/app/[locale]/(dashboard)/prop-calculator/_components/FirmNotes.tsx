'use client';

import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';

import { Locale } from '~/lib/i18n/Locale';
import { type TradingFirm } from '~/lib/prop-calculator';

import { PanelSkeleton, PanelSkeletonSize } from './PanelSkeleton';

interface FirmNotesProperties {
    firm: Pick<TradingFirm, 'id' | 'notes'>;
}

interface NoteListProperties {
    notes: readonly string[];
}

const DutchFirmNotes = dynamic(
    async () => {
        const { DUTCH_FIRM_NOTES } =
            await import('~/lib/prop-calculator/firms/notes/nl');
        return function DutchNoteList({ firm }: FirmNotesProperties) {
            return <NoteList notes={DUTCH_FIRM_NOTES[firm.id]} />;
        };
    },
    { loading: () => <PanelSkeleton size={PanelSkeletonSize.Bar} /> },
);

export function FirmNotes({ firm }: FirmNotesProperties) {
    return useLocale() === Locale.Dutch ? (
        <DutchFirmNotes firm={firm} />
    ) : (
        <NoteList notes={firm.notes} />
    );
}

function NoteList({ notes }: NoteListProperties) {
    return notes.map((note) => <p key={note}>{note}</p>);
}
