'use client';

import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';

import { SkeletonText } from '~/components/ui/skeleton';
import { Locale } from '~/lib/i18n/Locale';
import { type TradingFirm } from '~/lib/prop-calculator';

interface FirmNotesProperties {
    firm: Pick<TradingFirm, 'id' | 'notes'>;
}

interface NoteListProperties {
    notes: readonly string[];
}

const PENDING_NOTE_WIDTHS = ['w-full', 'w-5/6', 'w-2/3'] as const;

const DutchFirmNotes = dynamic(
    async () => {
        const { DUTCH_FIRM_NOTES } =
            await import('~/lib/prop-calculator/firms/notes/nl');
        return function DutchNoteList({ firm }: FirmNotesProperties) {
            return <NoteList notes={DUTCH_FIRM_NOTES[firm.id]} />;
        };
    },
    { loading: PendingNoteList },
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

function PendingNoteList() {
    return PENDING_NOTE_WIDTHS.map((width) => (
        <p key={width}>
            <SkeletonText className={width} />
        </p>
    ));
}
