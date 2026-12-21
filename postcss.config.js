const isProduction = process.env.NODE_ENV === 'production';

const plugins = {
    '@tailwindcss/postcss': {},
    ...(isProduction && {
        cssnano: {
            options: { discardComments: { removeAll: true } },
        },
    }),
};

export default { plugins };
