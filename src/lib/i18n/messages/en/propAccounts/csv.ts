export const csvFailureMessages = {
    'duplicate-columns': 'The header repeats the columns: {columns}',
    empty: 'The CSV has no data rows',
    'missing-columns': 'The header is missing the columns: {columns}',
    'too-large':
        'The CSV is {actual, number} bytes; the limit is {limit, number} bytes ({kilobytes, number} KB)',
    'too-many-rows':
        'The CSV has {actual, number} data rows; at most {limit, number} can be imported at once',
    'unknown-columns': 'The header has unknown columns: {columns}',
    unnamedColumn: '(empty)',
} as const;
