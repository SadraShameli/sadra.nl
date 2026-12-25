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

export function PostingHarness({
    bookings,
    onCompleted,
    question = PostingQuestion.None,
}: {
    readonly bookings: Booking[];
    readonly onCompleted: (sent: PostingCounts) => void;
    readonly question?: PostingQuestion;
}) {
    const posting = useRunPosting({
        accountingCredentialId: 'books',
        bookings,
        onCompleted,
        runId: RunId('run'),
    });
    return (
        <>
            <PostRunButton
                bookingCount={bookings.length}
                posting={posting}
                question={question}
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
