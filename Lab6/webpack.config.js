const path = require("path");
const CopyWebpackPlugin = require("copy-webpack-plugin");

const commonConfig = {
  mode: "development",
  devtool: "source-map",
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
};

const mainAndPreloadConfig = {
  ...commonConfig,
  target: "electron-main",
  entry: {
    lab6_main: "./src/lab6/main.ts",
    lab6_preload: "./src/lab6/preload.ts",
    dialog_preload: "./src/lab6/dialogPreload.ts",
    object2_main: "./src/object2/main.ts",
    object2_preload: "./src/object2/preload.ts",
    object3_main: "./src/object3/main.ts",
    object3_preload: "./src/object3/preload.ts",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js",
  },
  node: {
    __dirname: false,
    __filename: false,
  },
};

const rendererConfig = {
  ...commonConfig,
  target: "electron-renderer",
  entry: {
    lab6_renderer: "./src/lab6/renderer.ts",
    dialog_renderer: "./src/lab6/dialogRenderer.ts",
    object2_renderer: "./src/object2/renderer.ts",
    object3_renderer: "./src/object3/renderer.ts",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js",
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        { from: "src/lab6/index.html", to: "lab6.html" },
        { from: "src/lab6/dialog.html", to: "dialog.html" },
        { from: "src/object2/index.html", to: "object2.html" },
        { from: "src/object3/index.html", to: "object3.html" },
      ],
    }),
  ],
};

module.exports = [mainAndPreloadConfig, rendererConfig];
