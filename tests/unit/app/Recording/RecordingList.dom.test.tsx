import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { RecordingList } from '~/app/[locale]/(app)/_components/Recording/RecordingList';
import { RECORDINGS_PAGE_MAX_LIMIT } from '~/lib/schemas/sensor';

function listOf(count: number): string {
    return renderToStaticMarkup(
        <RecordingList
            currentIdx={0}
            isLoading={false}
            isPlaying={false}
            onSelect={vi.fn()}
            recordings={Array.from({ length: count }, (_, index) => ({
                created_at: new Date('2026-01-01T00:00:00Z'),
                device_id: 1,
                duration_seconds: 60,
                file_name: `clip ${index}`,
                id: index + 1,
                location_id: 1,
            }))}
        />,
    );
}

describe('RecordingList', () => {
    it('says that older recordings are not listed once the list is full', () => {
        expect(listOf(RECORDINGS_PAGE_MAX_LIMIT)).toContain(
            'Only the newest 500 recordings are listed.',
        );
    });

    it('says nothing while every recording is listed', () => {
        expect(listOf(3)).not.toContain('are listed');
    });
});
