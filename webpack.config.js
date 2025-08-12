const path = require('path');

// Base configuration for both extension and web parts
const baseConfig = {
  mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
  devtool: process.env.NODE_ENV === 'production' ? 'source-map' : 'inline-source-map',
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: {
          loader: 'ts-loader',
          options: {
            transpileOnly: true,
            happyPackMode: true
          }
        },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    fallback: {
      "path": require.resolve("path-browserify"),
      "fs": false,
      "fs/promises": false,
      "crypto": require.resolve("crypto-browserify"),
      "stream": require.resolve("stream-browserify"),
      "buffer": require.resolve("buffer/"),
      "util": require.resolve("util/"),
      "http": require.resolve("stream-http"),
      "https": require.resolve("https-browserify"),
      "vm": require.resolve("vm-browserify"),
      "url": require.resolve("url"),
      "zlib": require.resolve("browserify-zlib"),
      "os": require.resolve("os-browserify/browser"),
      "assert": require.resolve("assert"),
      "net": false,
      "tls": false,
      "child_process": false,
      "canvas": false,
      "bufferutil": false,
      "utf-8-validate": false
    }
  },
  externals: {
    vscode: 'commonjs vscode'
  },
};

// Configuration for the VS Code extension
const extensionConfig = {
  ...baseConfig,
  target: 'node',
  entry: './src/extension.ts',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'extension.js',
    libraryTarget: 'commonjs2',
  },
  // For the extension, we don't need the fallbacks since it runs in Node.js
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
};

// Configuration for the web part (React components)
const webConfig = {
  ...baseConfig,
  target: 'web',
  entry: './src/webview/index.tsx',
  output: {
    path: path.resolve(__dirname, 'dist/webview'),
    filename: 'webview.js',
  },
};

// We don't need a separate research config as it should be included in the extension bundle
// The research module will be imported directly by the extension

module.exports = [extensionConfig, webConfig];