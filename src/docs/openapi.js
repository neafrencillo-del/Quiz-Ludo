'use strict';

// One source of truth: the OpenAPI document is written in src/docs/openapi.yaml
// and read once when the API starts. The version comes from package.json.
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const pkg = require('../../package.json');

const openapiSpec = YAML.parse(fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'));
openapiSpec.info.version = pkg.version;

module.exports = openapiSpec;
