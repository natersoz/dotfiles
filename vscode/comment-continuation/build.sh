#!/bin/zsh
# Package this extension as a .vsix (a zip with a manifest), without
# vsce or Node. Usage: build.sh <output.vsix>

set -eu

here=${0:A:h}
out=${1:A}
version=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$here/package.json")
stage=$(mktemp -d)
trap 'command rm -rf "$stage"' EXIT

mkdir "$stage/extension"
command cp "$here/package.json" "$here/extension.js" "$stage/extension/"

cat > "$stage/[Content_Types].xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension=".json" ContentType="application/json"/>
<Default Extension=".js" ContentType="application/javascript"/>
<Default Extension=".vsixmanifest" ContentType="text/xml"/>
</Types>
XML

cat > "$stage/extension.vsixmanifest" <<XML
<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id="c-comment-continuation" Version="$version" Publisher="natersoz"/>
    <DisplayName>C/C++ comment continuation</DisplayName>
    <Description xml:space="preserve">Enter inside a /* */ comment starts the next line with ' * '.</Description>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.80.0"/>
    </Properties>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
  </Assets>
</PackageManifest>
XML

command rm -f "$out"
(cd "$stage" && zip -qr "$out" "[Content_Types].xml" extension.vsixmanifest extension)
echo "built   $out"
