const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const path = require("path");
const fs = require("fs");
const deps = require("./package.json").dependencies;

// Load remotes from config
const remotesConfigPath = path.resolve(__dirname, "public/remotes.config.json");
const remotes = JSON.parse(fs.readFileSync(remotesConfigPath, "utf-8")).remotes;

module.exports = {
  entry: "./src/index.tsx",
  mode: "development",
  devServer: {
    port: 3000,
    open: true,
    historyApiFallback: true,
  },
  output: {
    publicPath: "auto",
    clean: true,
  },

  resolve: {
    alias: {
      "@mui/material": path.resolve(__dirname, "node_modules/@mui/material"),
      "@emotion/react": path.resolve(__dirname, "node_modules/@emotion/react"),
      "@emotion/styled": path.resolve(__dirname, "node_modules/@emotion/styled"),
    },
    extensions: [".tsx", ".ts", ".js"],
  },

  module: {
    rules: [
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: "ts-loader",
      },
      {
        test: /\.svg$/i,
        type: "asset/resource",
      },
      {
        test: /\.(png|jpe?g|gif)$/i,
        type: "asset/resource",
      },
    ],
  },

  plugins: [
    new ModuleFederationPlugin({
      name: "host",
      filename: "remoteEntry.js",
      exposes: {
        "./validations": "./src/utils/validations.ts",
        "./userSlice": "./src/store/userSlice",
        "./userTypes": "./src/store/userTypes.ts",
      },

      remotes,

      shared: {
        react: { singleton: true, requiredVersion: deps.react },
        "react-dom": { singleton: true, requiredVersion: deps["react-dom"] },
        "react-router-dom": { singleton: true, requiredVersion: deps["react-router-dom"] },
        "@reduxjs/toolkit": { singleton: true, requiredVersion: deps["@reduxjs/toolkit"] },
        "react-redux": { singleton: true, requiredVersion: deps["react-redux"] },
        "@mui/material": { singleton: true, requiredVersion: deps["@mui/material"] },
        "@emotion/react": { singleton: true, requiredVersion: deps["@emotion/react"] },
        "@emotion/styled": { singleton: true, requiredVersion: deps["@emotion/styled"] },
      },
    }),
    new HtmlWebpackPlugin({
      template: "./public/index.html",
    }),
  ],
};
