module.exports = {
    presets: ['@babel/env', '@babel/react', '@babel/preset-typescript'],
    plugins: ['@babel/plugin-proposal-export-default-from'],
    env: {
        production: {
            plugins: [
                [
                    'babel-plugin-polyfill-corejs3',
                    {
                        method: 'usage-global',
                        version: require('core-js/package.json').version,
                    },
                ],
                '@babel/plugin-transform-react-constant-elements',
                'transform-react-remove-prop-types',
            ],
        },
        test: {
            presets: [
                [
                    '@babel/preset-env',
                    {
                        targets: { node: 'current' },
                        modules: 'commonjs',
                    },
                ],
            ],
            plugins: [
                [
                    'dynamic-import-node',
                    {
                        noInterop: true,
                    },
                ],
                '@babel/plugin-transform-runtime',
            ],
        },
        cc: {
            plugins: [
                [
                    'dynamic-import-node',
                    {
                        noInterop: true,
                    },
                ],
                '@babel/plugin-transform-runtime',
                'istanbul',
            ],
        },
    },
};
