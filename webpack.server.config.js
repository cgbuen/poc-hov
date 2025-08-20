const path = require('path');
const { VueLoaderPlugin } = require('vue-loader');

module.exports = {
  mode: 'production',
  target: 'node',
  entry: './src/entry-server.js',
  output: {
    path: path.resolve(__dirname, 'dist/server'),
    filename: 'entry-server.cjs',
    clean: true,
    library: {
      type: 'commonjs2',
    },
  },
  externals: {
    'vue': 'vue',
    'vue/server-renderer': 'vue/server-renderer'
  },
  module: {
    rules: [
      {
        test: /\.vue$/,
        loader: 'vue-loader',
      },
      {
        test: /\.css$/,
        use: ['null-loader'],
      },
    ],
  },
  plugins: [
    new VueLoaderPlugin(),
  ],
  resolve: {
    extensions: ['.js', '.vue'],
  },
  optimization: {
    runtimeChunk: false,
    splitChunks: false,
  },
};
