import { act } from 'react';

const TITLE = 'How this is calculated';

export function calculationNotesText(scope: ParentNode): string {
    const button = [
        ...scope.querySelectorAll<HTMLButtonElement>('button'),
    ].find(({ textContent }) => textContent === TITLE);
    if (button === undefined) throw new Error(`no button ${TITLE}`);
    if (button.getAttribute('aria-expanded') !== 'true') {
        act(() => {
            button.click();
        });
    }
    return button.parentElement?.textContent.replace(TITLE, '') ?? '';
}
