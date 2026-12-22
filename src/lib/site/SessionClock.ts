const MINUTES_PER_HOUR = 60;

export const CHAPTER_MINUTES = 65;
export const OPENING_MINUTE = 9 * MINUTES_PER_HOUR + 30;
export const CLOSING_MINUTE = 16 * MINUTES_PER_HOUR;

export function sessionTime(minute: number): string {
    const bounded = Math.round(
        Math.min(CLOSING_MINUTE, Math.max(OPENING_MINUTE, minute)),
    );
    return [Math.floor(bounded / MINUTES_PER_HOUR), bounded % MINUTES_PER_HOUR]
        .map((part) => String(part).padStart(2, '0'))
        .join(':');
}
