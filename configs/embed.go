package configs

import _ "embed"

//go:embed editorconfig
var Editorconfig []byte

//go:embed editorconfig-checker.json
var EditorconfigChecker []byte

//go:embed eslint.config.js
var EslintConfig []byte

//go:embed tsconfig.json
var Tsconfig []byte
