const DATED_TEXT = /^\d{4}-\d{2}-\d{2}(?:T|$)/;
const FIRST_TIMESTAMP = Date.UTC(1973, 0, 1);
const NUMBER_QUERY = /^[-+]?[$€]?\s?\d[\d.,\s]*$/;
const NOT_A_DIGIT = /\D/g;

export function isFoundBySearch(
    value: unknown,
    query: string,
    dateText: (date: Date | string) => string,
): boolean {
    const wanted = query.trim().toLowerCase();
    if (wanted === '') return true;
    if (typeof value === 'number')
        return value >= FIRST_TIMESTAMP
            ? doesContain(dateText(new Date(value)), wanted)
            : NUMBER_QUERY.test(wanted) &&
                  [String(value), value.toFixed(2)].some((shown) =>
                      digitsOf(shown).includes(digitsOf(wanted)),
                  );
    if (value instanceof Date) return doesContain(dateText(value), wanted);
    if (typeof value !== 'string') return false;
    return (
        doesContain(value, wanted) ||
        (DATED_TEXT.test(value) && doesContain(dateText(value), wanted))
    );
}

function digitsOf(text: string): string {
    return text.replaceAll(NOT_A_DIGIT, '');
}

function doesContain(text: string, wanted: string): boolean {
    return text.toLowerCase().includes(wanted);
}
