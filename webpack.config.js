const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production';
  return {
    entry: path.resolve(__dirname, 'src/index.js'),
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isProd ? 'overide_network.min.js' : 'overide_network.js',
      library: {
        name: 'OverrideNetwork',
        type: 'umd',
        export: 'default',
      },
      globalObject: 'this',
      clean: false,
    },
    mode: isProd ? 'production' : 'development',
    devtool: isProd ? false : 'source-map',
    optimization: {
      minimize: isProd,
      minimizer: [
        new TerserPlugin({
          extractComments: false,
          terserOptions: {
            format: { comments: false },
            compress: { drop_console: false },
          },
        }),
      ],
    },
    module: {
      rules: [
        {
          test: /\.m?js$/,
          exclude: /(node_modules|bower_components)/,
          use: [],
        },
      ],
    },
  };
};
