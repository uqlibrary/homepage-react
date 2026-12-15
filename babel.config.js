module.exports = {
    presets: ['@babel/env', '@babel/react', '@babel/preset-typescript'],
    plugins: ['@babel/plugin-proposal-export-default-from'],
    env: {
        production: {
            presets: [
                [
                    '@babel/preset-env',
                    {
                        modules: false,
                        useBuiltIns: 'usage',
                        corejs: 3,
                    },
                ],
            ],
            plugins: ['@babel/plugin-transform-react-constant-elements', 'transform-react-remove-prop-types'],
        },
        test: {
            presets: [
                [
                    '@babel/preset-env',
                    {
                        targets: {
                            node: 'current',
                        },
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
                [
                    '@babel/plugin-transform-runtime',
                    {
                        helpers: false,
                        regenerator: true,
                        corejs: false,
                    },
                ],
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
                [
                    '@babel/plugin-transform-runtime',
                    {
                        helpers: false,
                        regenerator: true,
                        corejs: false,
                    },
                ],
                'istanbul',
            ],
        },
    },
};
