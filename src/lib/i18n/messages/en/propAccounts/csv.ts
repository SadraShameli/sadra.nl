export const csvFailureMessages = {
    'duplicate-columns': 'These columns appear twice: {columns}',
    empty: 'The file has no rows',
    'missing-columns': 'These columns are missing: {columns}',
    'too-large':
        'The file has {actual, number} bytes; at most {limit, number} are allowed ({kilobytes, number} KB)',
    'too-many-rows':
        'The file has {actual, number} rows; at most {limit, number} are allowed',
    'unknown-columns':
        'These columns are not known: {columns}. You can use: {known}',
    unnamedColumn: '(empty)',
} as const;
