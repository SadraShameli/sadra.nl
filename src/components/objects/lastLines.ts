import { fitText, type TextRoom, textWidth } from './fitText';

const SPACE = ' ';

export function lastLines(
    text: string,
    room: TextRoom,
    count: number,
): string[] {
    const available = room.width / room.fontSize;
    const spaceWidth = textWidth(SPACE);
    const lines: string[] = [];
    let used = Infinity;
    for (const word of text.split(/\s+/u)) {
        if (word === '') continue;
        const width = textWidth(word);
        const last = lines.at(-1);
        if (last !== undefined && used + spaceWidth + width <= available) {
            lines[lines.length - 1] = last + SPACE + word;
            used += spaceWidth + width;
        } else {
            lines.push(fitText(word, room));
            used = width;
        }
    }
    return lines.slice(-count);
}
