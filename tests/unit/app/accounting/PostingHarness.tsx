import type { Booking } from '~/lib/accounting/core/types';

import { BookingsTable } from '~/app/[locale]/(dashboard)/profile/accounting/_components/BookingsTable';
import {
    PostingQuestion,
    PostingReport,
    PostRunButton,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunPosting';
import {
    type PostingCounts,
    useRunPosting,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/useRunPosting';
import { RunId } from '~/lib/accounting/core/ids';

const NEWEST_ENTRY = {
    isReading: false,
    isWithinBooks: false,
    read: () => undefined,
};

export function PostingHarness({
    bookings,
    onCompleted,
}: {
    readonly bookings: Booking[];
    readonly onCompleted: (sent: PostingCounts) => void;
}) {
    const posting = useRunPosting({
        accountingCredentialId: 'books',
        bookings,
        isSavingEdits: false,
        onCompleted,
        runId: RunId('run'),
    });
    return (
        <>
            <PostRunButton
                bookingCount={bookings.length}
                newestEntry={NEWEST_ENTRY}
                posting={posting}
                question={PostingQuestion.Post}
                targetLabel="eBoekhouden"
            />
            <PostingReport posting={posting} />
            <BookingsTable
                bookings={bookings}
                credentialId="books"
                ledgerOptions={[]}
                onEdit={() => undefined}
                postings={posting.byTxnId}
                rules={[]}
            />
        </>
    );
}
