import { act } from 'react';

const lastOpened: { element: HTMLElement | null } = { element: null };

export function chooseRowAction(
    rowLabel: string,
    actionLabel: string,
    index = 0,
): void {
    openRowActions(rowLabel, index);
    clickRowAction(actionLabel);
}

export function clickRowAction(actionLabel: string): void {
    const item = rowActionItem(actionLabel);
    act(() => {
        item.click();
    });
}

export function closeRowActions(): void {
    const active = document.activeElement;
    if (active === null) throw new Error('no open row actions');
    act(() => {
        active.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
        );
    });
}

export function confirmButton(label: string): HTMLButtonElement {
    const button = [
        ...document.body.querySelectorAll<HTMLButtonElement>(
            ':scope [role="alertdialog"] button',
        ),
    ].find((candidate) => candidate.textContent === label);
    if (button === undefined) throw new Error(`no ${label} confirmation`);
    return button;
}

export function confirmRowAction(confirmLabel: string): void {
    const button = confirmButton(confirmLabel);
    act(() => {
        button.click();
    });
}

export function isRowActionDisabled(label: string): boolean {
    const item = rowActionItem(label);
    return (
        item.getAttribute('aria-disabled') === 'true' ||
        (item instanceof HTMLButtonElement && item.disabled)
    );
}

export function openRowActions(rowLabel: string, index = 0): HTMLButtonElement {
    const trigger = rowActionsTrigger(rowLabel, index);
    lastOpened.element = trigger;
    act(() => {
        trigger.focus();
        if (isSingleAction(trigger)) return;
        trigger.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
    return trigger;
}

export function rowActionItem(label: string): HTMLElement {
    const found = [
        ...document.body.querySelectorAll<HTMLElement>(
            ':scope [role="menuitem"]',
        ),
    ].find((candidate) => candidate.textContent === label);
    const item = found ?? singleAction(label);
    if (item === undefined) throw new Error(`no ${label} item`);
    return item;
}

export function rowActionLabels(): string[] {
    if (
        lastOpened.element?.isConnected === true &&
        isSingleAction(lastOpened.element)
    )
        return [singleActionName(lastOpened.element)];
    return [
        ...document.body.querySelectorAll<HTMLElement>(
            ':scope [role="menuitem"]',
        ),
    ].map((item) => item.textContent);
}

export function rowActionsTrigger(
    rowLabel: string,
    index = 0,
): HTMLButtonElement {
    const trigger = rowActionsTriggers(rowLabel)[index];
    if (trigger === undefined) throw new Error(`no actions for ${rowLabel}`);
    return trigger;
}

export function rowActionsTriggers(rowLabel: string): HTMLButtonElement[] {
    return [
        ...document.body.querySelectorAll<HTMLButtonElement>(
            ':scope .app-row-actions',
        ),
    ].filter((trigger) => {
        const name = trigger.getAttribute('aria-label') ?? '';
        return (
            name === `Actions for ${rowLabel}` || name.endsWith(`: ${rowLabel}`)
        );
    });
}

function isSingleAction(element: HTMLElement): boolean {
    return (
        element.matches('.app-row-actions') &&
        element.getAttribute('aria-haspopup') === null
    );
}

function singleAction(label: string): HTMLElement | undefined {
    const singles = [
        ...document.body.querySelectorAll<HTMLElement>(
            ':scope .app-row-actions',
        ),
    ].filter(
        (element) =>
            isSingleAction(element) && singleActionName(element) === label,
    );
    return (
        singles.find((element) => element === lastOpened.element) ?? singles[0]
    );
}

function singleActionName(element: HTMLElement): string {
    return (element.getAttribute('aria-label') ?? '').split(': ', 1)[0] ?? '';
}
