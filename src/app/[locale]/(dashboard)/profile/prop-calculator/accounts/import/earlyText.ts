import { type ImportKind } from './importKind';

const SELECTOR = 'textarea[data-early-text]';

const typed = new Map<string, string>();

export function takeEarlyText(kind: ImportKind): string {
    const text = typed.get(kind) ?? '';
    typed.clear();
    document.removeEventListener('input', keepInput);
    return text;
}

function keep(field: Element): void {
    if (field instanceof HTMLTextAreaElement && field.matches(SELECTOR)) {
        typed.set(field.dataset.earlyText ?? '', field.value);
    }
}

function keepInput({ target }: Event): void {
    if (target instanceof Element) keep(target);
}

if (typeof document !== 'undefined') {
    for (const field of document.querySelectorAll(SELECTOR)) keep(field);
    document.addEventListener('input', keepInput);
}
