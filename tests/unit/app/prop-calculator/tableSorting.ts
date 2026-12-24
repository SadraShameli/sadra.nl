import { act } from 'react';

export function clickColumnHeader(scope: ParentNode, header: string): void {
    const button = [
        ...scope.querySelectorAll<HTMLButtonElement>(':scope thead th button'),
    ].find((candidate) => candidate.textContent.trim() === header);
    if (button === undefined) throw new Error(`no sortable ${header} column`);
    act(() => {
        button.click();
    });
}

export function columnTexts(scope: ParentNode, header: string): string[] {
    const headers = [
        ...scope.querySelectorAll<HTMLTableCellElement>(':scope thead th'),
    ];
    const index = headers.findIndex(
        (candidate) => candidate.textContent.trim() === header,
    );
    if (index === -1) throw new Error(`no ${header} column`);
    return [
        ...scope.querySelectorAll<HTMLTableRowElement>(':scope tbody tr'),
    ].map((row) => row.cells[index]?.textContent ?? '');
}
