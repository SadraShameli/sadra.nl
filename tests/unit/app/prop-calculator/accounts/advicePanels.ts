import { act } from 'react';

export function acceptButton(scope: ParentNode): HTMLButtonElement | undefined {
    return [...scope.querySelectorAll('button')].find((button) =>
        button.textContent.startsWith('Accept $'),
    );
}

export function acceptRisk(scope: ParentNode): void {
    click(acceptButton(scope));
    const question = document.querySelector('[role="alertdialog"]');
    if (question === null) throw new Error('no question before accepting');
    click(acceptButton(question));
}

export function findPanel(scope: ParentNode, title: string): Element | null {
    return (
        [...scope.querySelectorAll('.app-tool__panel')].find(
            (panel) =>
                panel.querySelector('h2, h3')?.textContent.trim() === title,
        ) ?? null
    );
}

export function panelOf(scope: ParentNode, title: string): Element {
    const panel = findPanel(scope, title);
    if (panel === null) throw new Error(`no panel ${title}`);
    return panel;
}

function click(button: HTMLButtonElement | undefined): void {
    if (button === undefined) throw new Error('no accept button');
    act(() => {
        button.click();
    });
}
