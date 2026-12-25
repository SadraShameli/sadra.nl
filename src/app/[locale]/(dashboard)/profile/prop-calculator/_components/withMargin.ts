const MARGIN_SIGN = '\u{A0}±\u{A0}';

export function withMargin(value: string, margin: string): string {
    return `${value}${MARGIN_SIGN}${margin}`;
}
