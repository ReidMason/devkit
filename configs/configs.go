// Package configs embeds the canonical config files shipped with devkit.
package configs

import "embed"

// FS holds every canonical config file in this directory.
//
//go:embed *.yml *.yaml *.json *.js *.css editorconfig
var FS embed.FS
