const tsConfigPaths = require('tsconfig-paths');
const path = require('path');

const baseUrl = path.join(__dirname, 'src');
const paths = {
  '@/*': ['./*'],
};

tsConfigPaths.register({
  baseUrl,
  paths,
});