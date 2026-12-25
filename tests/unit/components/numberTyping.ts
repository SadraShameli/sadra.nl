import { act } from 'react';

import { typeInto } from './formDialog';

export function appendTo(input: HTMLInputElement, text: string): void {
    for (const character of text) typeInto(input, input.value + character);
}

export function pasteOver(input: HTMLInputElement, text: string): void {
    const paste = new Event('paste', { bubbles: true });
    Object.defineProperty(paste, 'clipboardData', {
        value: { getData: () => text },
    });
    act(() => {
        input.dispatchEvent(paste);
    });
    typeInto(input, text);
}

export function typeOver(input: HTMLInputElement, text: string): void {
    typeInto(input, text.slice(0, 1));
    appendTo(input, text.slice(1));
}
