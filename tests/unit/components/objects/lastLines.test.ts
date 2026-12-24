import { describe, expect, it } from 'vitest';

import { fitText } from '~/components/objects/fitText';
import { lastLines } from '~/components/objects/lastLines';

const ROOM = { fontSize: 21, width: 236 };
const STORY = Array.from({ length: 60 }, (_, index) => `word${index}`);

describe('the last lines of a message', () => {
    it('keeps a short message on one line', () => {
        expect(lastLines('Hi Sadra,', ROOM, 5)).toEqual(['Hi Sadra,']);
    });

    it('has no lines for an empty message', () => {
        expect(lastLines(' \n ', ROOM, 5)).toEqual([]);
    });

    it('shows the end of a long message, in order and without gaps', () => {
        const lines = lastLines(STORY.join(' '), ROOM, 5);
        expect(lines).toHaveLength(5);
        expect(STORY.join(' ').endsWith(lines.join(' '))).toBe(true);
    });

    it('never writes a line that is wider than the paper', () => {
        const lines = lastLines(STORY.join('\n'), ROOM, 40);
        for (const line of lines) {
            expect(fitText(line, ROOM)).toBe(line);
        }
    });

    it('cuts one word that is wider than the paper', () => {
        const [line = ''] = lastLines('m'.repeat(4000), ROOM, 5);
        expect(line).toMatch(/^m+…$/u);
    });
});
