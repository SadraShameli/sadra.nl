import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

interface Mounted {
    readonly container: HTMLDivElement;
    readonly root: Root;
}

const mounted: Mounted[] = [];

export async function clickButton(text: RegExp): Promise<void> {
    const button = [...document.querySelectorAll('button')].find((node) =>
        text.test(node.textContent),
    );
    if (button === undefined) throw new TypeError(`no button ${text}`);
    await act(async () => {
        button.click();
        await settle();
    });
}

export function hrefOf(text: string): null | string {
    const link = [...document.querySelectorAll('a')].find(
        (node) => node.textContent.trim() === text,
    );
    if (link === undefined) throw new TypeError(`no link ${text}`);
    return link.getAttribute('href');
}

export function inputNamed(name: string): HTMLInputElement {
    const input = document.querySelector(`input[name="${CSS.escape(name)}"]`);
    if (!(input instanceof HTMLInputElement)) {
        throw new TypeError(`no input named ${name}`);
    }
    return input;
}

export async function render(element: ReactNode): Promise<void> {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    mounted.push({ container, root });
    await act(async () => {
        root.render(element);
        await settle();
    });
}

export async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
}

export async function submitForm(): Promise<void> {
    const form = document.querySelector('form');
    if (form === null) throw new TypeError('no form rendered');
    await act(async () => {
        form.dispatchEvent(
            new Event('submit', { bubbles: true, cancelable: true }),
        );
        await settle();
    });
}

export async function typeInto(name: string, value: string): Promise<void> {
    const input = inputNamed(name);
    await act(async () => {
        Reflect.set(HTMLInputElement.prototype, 'value', value, input);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await settle();
    });
}

export async function unmountAll(): Promise<void> {
    for (const { container, root } of mounted.splice(0)) {
        await act(async () => {
            root.unmount();
            await settle();
        });
        container.remove();
    }
}
