const fs = require("fs");
const path = require("path");
const webpack = require("webpack");
const dotenv = require("dotenv");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const { localIdent } = require("./src/build/local-ident");
const { REGISTRY_DIR, writeRegistry, configuredPages } = require("./src/build/pages");
const { assetPath } = require("./src/build/asset-url");
const { loadNoteSites, siteTitles, siteLinks } = require("./src/utils/settings");
const { relinkShell } = require("./src/utils/shell");

dotenv.config({ path: path.resolve(__dirname, ".env") });

/** The site_path pages from settings.json, for the dev server's proxy below.
 * Quietly: the server reports what is wrong with the file when it starts. */
const SITE_PATHS = (() => {
    const { error } = console;
    console.error = () => {};
    try {
        const taken = configuredPages().pages.map((page) => page.slug);
        return loadNoteSites({ taken }).map((site) => `/${site.sitePath}`);
    } catch {
        return [];
    } finally {
        console.error = error;
    }
})();

/** The title and subtitle each entry of "notes" gives itself in settings.json,
 * handed to the app next to the REACT_APP_ values of .env — see
 * src/constants.js. A settings.json that does not parse stops the build. */
process.env.REACT_APP_SITE_TITLES = JSON.stringify(siteTitles());
/** The same for the "links" an entry lists: its own, in place of REACT_APP_LINKS. */
process.env.REACT_APP_SITE_LINKS = JSON.stringify(siteLinks());

/** The landing pages are listed in settings.json and can sit anywhere on the
 * machine; this writes the modules behind the @pages alias from that list.
 * Once per start: restart after changing settings.json. */
writeRegistry();

/** .babelrc, said here instead: babel only applies a .babelrc to files below
 * the folder it is in, and a page may be outside this project. */
const babelOptions = {
    babelrc: false,
    configFile: false,
    cwd: __dirname,
    presets: ["@babel/preset-env", "@babel/preset-react"],
    plugins: ["@babel/plugin-transform-runtime"],
};

/** Pages served deeper than one segment, for the dev server below: it answers
 * every page with public/index.html, whose relative links only reach the
 * bundle from one level down — see src/utils/shell.js. */
const NESTED_PAGES = configuredPages().pages
    .map((page) => page.slug)
    .filter((slug) => slug.includes("/"));

/*We are basically telling webpack to take index.js from entry. Then check for all file extensions in resolve. 
After that apply all the rules in module.rules and produce the output and place it in main.js in the public folder.*/

module.exports = (_, argv = {}) => {
    const mode = argv.mode || process.env.NODE_ENV || "development";

    /** Production pulls the styles out into public/main.css so the prerendered
     * HTML arrives already styled — style-loader only has them once main.js has
     * run, which is exactly the wait the prerender exists to remove. Development
     * keeps style-loader for hot reloading. */
    const isProduction = mode === "production";
    const styleLoader = isProduction ? MiniCssExtractPlugin.loader : "style-loader";

    return {
        /** "mode"
         * the environment - development, production, none. tells webpack 
         * to use its built-in optimizations accordingly. default is production 
         */
        mode,
        /** "entry"
         * the entry point 
         */
        entry: "./index.js",
        output: {
            /** "path"
             * the folder path of the output file 
             */
            path: path.resolve(__dirname, "public"),
            /** "filename"
             * the name of the output file
             */
            filename: "main.js",
            /** "assetModuleFilename"
             * an imported page image — <page>/assets/… — is emitted at
             * assets/<site_path>/…, the same URL the prerender writes for it
             */
            assetModuleFilename: (pathData) => assetPath(pathData.filename)
        },
        /** "target"
         * setting "node" as target app (server side), and setting it as "web" is 
         * for browser (client side). Default is "web"
         */
        target: "web",
        devServer: {
            /** "port" 
             * port of dev server
            */
            port: "9500",
            /** "static" 
             * This property tells Webpack what static file it should serve
            */
            static: {
                directory: path.resolve(__dirname, "public"),
                watch: {
                    ignored: [path.resolve(__dirname, "public/note/**")],
                },
            },
            /** "open" 
             * opens the browser after server is successfully started
            */
            open: false,
            /** "hot"
             * enabling and disabling HMR. takes "true", "false" and "only". 
             * "only" is used if enable Hot Module Replacement without page 
             * refresh as a fallback in case of build failures
             */
            hot: true,
            /** "liveReload"
             * disable live reload on the browser. "hot" must be set to false for this to work
            */
            liveReload: true,
            proxy: [
                {
                    /** /note too: the note folder may be outside public/
                     * (settings.json), and only the Express server knows where.
                     * Below a site_path as well — /docs/abc/api and
                     * /docs/abc/note. And the site_path pages themselves: the
                     * server sends them with their asset links corrected for
                     * how deep the path is, which this dev server would not */
                    context: (pathname) =>
                        /^(\/[A-Za-z0-9_-]+)*\/(api|notes?)(\/|$)/.test(pathname)
                        || SITE_PATHS.includes(pathname.replace(/\/$/, "")),
                    target: `http://localhost:${process.env.PORT || 3180}`,
                }
            ],
            /** "setupMiddlewares"
             * a landing page at a nested path gets index.html with its links
             * to the bundle walked back up to the root
             */
            setupMiddlewares: (middlewares, devServer) => {
                NESTED_PAGES.forEach((slug) => {
                    devServer.app.get(`/${slug}`, (req, res) => {
                        const html = fs.readFileSync(path.resolve(__dirname, "public/index.html"), "utf8");
                        res.type("html").send(relinkShell(html, slug.split("/").length));
                    });
                });
                return middlewares;
            },
            /** "historyApiFallback"
             * landing page paths such as /liveboard are handled by the frontend,
             * so serve index.html instead of a 404
            */
            historyApiFallback: true
        },
        externals: {
            react: 'React',
            'react-dom': 'ReactDOM',
        },
        resolve: {
            /** "extensions" 
             * If multiple files share the same name but have different extensions, webpack will 
             * resolve the one with the extension listed first in the array and skip the rest. 
             * This is what enables users to leave off the extension when importing
             */
            extensions: ['.js', '.jsx', '.json'],
            /** "modules"
             * a page outside this project has no node_modules above it, so
             * what it imports is looked up here first
             */
            modules: [path.resolve(__dirname, 'node_modules'), 'node_modules'],
            alias: {
                '@components': path.resolve(__dirname, 'src/components'),
                '@ui': path.resolve(__dirname, 'src/ui'),
                '@utils': path.resolve(__dirname, 'src/utils'),
                '@constants': path.resolve(__dirname, 'src/constants.js'),
                /** generated from settings.json — see src/build/pages.js */
                '@pages': REGISTRY_DIR,
            }
        },
        plugins: [
            ...(isProduction ? [new MiniCssExtractPlugin({ filename: "main.css" })] : []),
            new webpack.DefinePlugin({
                'process.env': JSON.stringify(
                    Object.fromEntries([
                        ['NODE_ENV', mode],
                        ...Object.entries(process.env)
                            .filter(([key]) => key.startsWith('REACT_APP_')),
                    ])
                ),
            }),
        ],
        module: {
            /** "rules"
             * This says - "Hey webpack compiler, when you come across a path that resolves to a '.js or .jsx' 
             * file inside of a require()/import statement, use the babel-loader to transform it before you 
             * add it to the bundle. And in this process, kindly make sure to exclude node_modules folder from 
             * being searched"
             */
            rules: [
                {
                    test: /\.module\.css$/,
                    use: [
                        styleLoader,
                        {
                            loader: 'css-loader',
                            options: {
                                esModule: true,
                                modules: {
                                    namedExport: false,
                                    exportLocalsConvention: 'as-is',
                                    getLocalIdent: (context, _localIdentName, localName) =>
                                        localIdent(context.resourcePath, localName),
                                },
                            },
                        },
                    ],
                },
                {
                    test: /\.css$/,
                    exclude: /\.module\.css$/,
                    use: [styleLoader, 'css-loader'],
                },
                {
                    test: /\.(js|jsx)$/,    //kind of file extension this rule should look for and apply in test
                    exclude: /node_modules/, //folder to be excluded
                    use: { loader: 'babel-loader', options: babelOptions }, //loader which we are going to use
                    /** a page may sit in a repo whose package.json says
                     * "type": "module", where webpack would otherwise insist
                     * on the extension in every import */
                    resolve: { fullySpecified: false }
                },
                {
                    test: /\.(txt|md)$/i,
                    use: 'raw-loader',
                },
                {
                    test: /\.(webp|png|jpe?g|gif)$/i,
                    type: 'asset/resource',
                },
            ]
        }
    };
};
