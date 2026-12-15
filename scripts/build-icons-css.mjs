import { readFileSync, writeFileSync } from "node:fs";

const icons = JSON.parse(readFileSync(new URL("./icons.json", import.meta.url), "utf8"));
let css = `html.msk-on .msk-i {
  display: inline-block;
  flex: none;
  width: 20px;
  height: 20px;
  background: currentColor;
  -webkit-mask: var(--msk-icon) center / contain no-repeat;
  mask: var(--msk-icon) center / contain no-repeat;
}
`;
css += "html.msk-on {\n";
for (const [name, d] of Object.entries(icons)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${d}"/></svg>`;
  css += `  --msk-icon-${name}: url("data:image/svg+xml,${encodeURIComponent(svg)}");\n`;
}
css += "}\n";
for (const name of Object.keys(icons)) {
  css += `html.msk-on .msk-i-${name} {\n  --msk-icon: var(--msk-icon-${name});\n}\n`;
}
writeFileSync(new URL("../src/gmail/icons.css", import.meta.url), css);
