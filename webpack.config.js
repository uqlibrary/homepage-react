const chalk = require('chalk');
const { resolve, join } = require('path');
const webpack = require('webpack');

const HtmlWebpackPlugin = require('html-webpack-plugin');
const ProgressBarPlugin = require('progress-bar-webpack-plugin');
const ReactRefreshWebpackPlugin = require('@pmmmwh/react-refresh-webpack-plugin');
const Dotenv = require('dotenv-webpack');
// Fast Refresh is also disabled under Playwright (PW_IS_RUNNING): its overlay iframe can intercept
// clicks and cause flaky e2e timeouts, and the dev server does not need HMR while tests drive it.
const enableFastRefresh =
    process.env.NODE_ENV !== 'test' &&
    process.env.NODE_ENV !== 'cc' &&
    process.env.NODE_ENV !== 'production' &&
    !process.env.PW_IS_RUNNING;
const MomentTimezoneDataPlugin = require('moment-timezone-data-webpack-plugin');

const port = 2020;
const url = process.env.URL || 'localhost';
const useMock = !!process.env.USE_MOCK || false;
const publicPath = '';

module.exports = {
    mode: 'development',
    experiments: {
        css: true,
    },
    context: resolve(__dirname),
    // Source maps off under e2e (PW_IS_RUNNING) to save dev-server memory and build time; istanbul maps
    // coverage to source via the instrumentation itself, so no webpack source map is needed under cc.
    devtool: process.env.PW_IS_RUNNING ? false : 'source-map',
    entry: {
        browserUpdate: join(__dirname, 'public', 'browser-update.js'),
        index: join(__dirname, 'src', 'index.js'),
    },
    output: {
        filename: '[name].js',
        path: resolve(__dirname),
        pathinfo: true,
        publicPath: `http://${url}:${port}/${publicPath}`,
        // assetModuleFilename: 'images/[hash][ext][query]' // TBD
    },
    // when navigating away before the js finishes loading (e.g. rapid navigation or Playwright tests).
    // webpack-dev-middleware v8 reports these expected cancellations as
    // ERR_STREAM_PREMATURE_CLOSE, so suppress this specific log to avoid noise.
    infrastructureLogging: {
        console: {
            ...console,
            error: (...args) => {
                if (
                    args[0] === '[webpack-dev-middleware] Stream error:' &&
                    args[1]?.code === 'ERR_STREAM_PREMATURE_CLOSE'
                ) {
                    return;
                }

                console.error(...args);
            },
        },
    },
    devServer: {
        client: {
            logging: 'info',
            // No dev-server error overlay under e2e (PW_IS_RUNNING): its iframe can intercept clicks and
            // cause flaky timeouts. The overlay is a dev convenience only; a real build error still fails
            // the tests because the app never loads.
            overlay: !process.env.PW_IS_RUNNING,
        },
        compress: true,
        // contentBase: __dirname,
        // devMiddleware: {
        //     publicPath: '/public', // `/${publicPath}`,
        //     // stats: 'errors-only',
        // },
        headers: { 'X-Custom-Header': 'yes' },
        historyApiFallback: true,
        host: url,
        hot: 'only',
        server: {
            type: 'http',
        },
        // inline: true,
        // lazy: false,
        // noInfo: true,
        open: false,
        port: port,
        // publicPath: `/${publicPath}`,
        // quiet: false,
        // stats: 'errors-only',
        // watchContentBase: false,
        // disableHostCheck: true,
        proxy: [
            {
                context: ['/api/staging'],
                target: 'https://api.library.uq.edu.au',
                secure: false,
                changeOrigin: true,
                pathRewrite: {
                    '^/api/staging': '',
                },
            },
        ],
        // static: {
        //     directory: path.join(__dirname, 'public'),
        //     watch: false,
        // },
    },
    module: {
        rules: [
            {
                test: /\.[jt]sx?$/,
                include: [resolve(__dirname, 'src')],
                exclude: [/node_modules/, /custom_modules/, '/src/mocks/'],
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript'],
                        plugins: [
                            '@babel/plugin-proposal-export-default-from',
                            enableFastRefresh && 'react-refresh/babel',
                            'babel-plugin-istanbul',
                        ].filter(Boolean),
                        sourceMaps: true,
                        inputSourceMap: true,
                    },
                },
            },
            {
                test: /\.s[ac]ss$/i,
                include: [resolve(__dirname, 'src')],
                type: 'css/auto',
                use: [
                    'postcss-loader',
                    {
                        loader: 'sass-loader',
                        options: {
                            sourceMap: true,
                            sassOptions: {
                                loadPaths: [resolve(__dirname, './src')],
                                style: 'expanded',
                            },
                        },
                    },
                ],
            },
            {
                test: /\.(jpe?g|png|gif|svg)$/i,
                type: 'asset/resource',
            },
            {
                test: /\.(mp3|wav|ogg|m4a)$/i,
                type: 'asset/resource',
            },
        ],
    },
    plugins: [
        new HtmlWebpackPlugin({
            favicon: join(__dirname, 'public', 'favicon.ico'),
            filename: 'index.html',
            reusablejs: 'https://assets.library.uq.edu.au/reusable-webcomponents/uq-lib-reusable.min.js',
            // reusablejs: 'http://localhost:8080/uq-lib-reusable.min.js', // swap if needed in dev
            inject: true,
            template: join(__dirname, 'public', 'index.html'),
        }),
        new HtmlWebpackPlugin({
            template: './public/chatbot.html',
            filename: 'chatbot.html',
            chunks: [], // No JS chunks needed for this page
        }),
        new ProgressBarPlugin({
            format: `  building webpack... [:bar] ${chalk.green.bold(
                ':percent',
            )} (It took :elapsed seconds to build)\n`,
            clear: false,
        }),
        enableFastRefresh && new ReactRefreshWebpackPlugin(),
        new webpack.NoEmitOnErrorsPlugin(),
        new webpack.DefinePlugin({
            __DEVELOPMENT__: true,
            'process.env.NODE_ENV': JSON.stringify('development'),
            'process.env.USE_MOCK': JSON.stringify(useMock),
            'process.env.APP_URL': JSON.stringify(`http://${url}:${port}/`),
            'process.env.FULL_PATH': JSON.stringify(process.env.FULL_PATH),
            'process.env.TITLE_SUFFIX': JSON.stringify('LOCAL'),
            'process.env.ENABLE_LOG': JSON.stringify(
                !!process.env.CI_BRANCH && process.env.NODE_ENV !== 'test' && process.env.NODE_ENV !== 'cc',
            ),
            'process.env.BRANCH': JSON.stringify('development'),
            'process.env.GIT_SHA': JSON.stringify(process.env.CI_COMMIT_ID),
            'process.env.SESSION_COOKIE_NAME': JSON.stringify(process.env.SESSION_COOKIE_NAME),
        }),
        new Dotenv(),
        new MomentTimezoneDataPlugin({
            matchZones: /^Australia\/Brisbane/,
        }),
        new webpack.ProvidePlugin({
            process: 'process/browser',
        }),
    ],
    resolve: {
        descriptionFiles: ['package.json'],
        enforceExtension: false,
        extensions: ['.jsx', '.js', '.ts', '.tsx', '.json'],
        modules: ['src', 'node_modules', 'custom_modules'],
        alias: {
            '@material-ui/styles': resolve(__dirname, 'node_modules', '@material-ui/styles'),
        },
        fallback: {
            'process/browser': require.resolve('process/browser'),
        },
    },
    optimization: {
        splitChunks: {
            minChunks: 6,
            cacheGroups: {
                commons: {
                    chunks: 'all',
                },
            },
        },
    },
};
