const path = require("path");
const { ROOT, pageOf } = require("./pages");

// The class name a CSS module local turns into. webpack asks for it while it
// builds main.css, and the prerender asks for it while it writes the static
// HTML — the markup on disk only lines up with the stylesheet because both
// sides go through here. Deterministic on purpose: a content hash would leave
// the prerender with no way to guess the name webpack settled on.
//
// A page's styles are named after its slug and the path inside the page, not
// after where its folder happens to be on this machine.
const localIdent = (resourcePath, localName) => {
  const page = pageOf(resourcePath);
  const scope = (page
    ? path.join("pages", page.slug, page.relative)
    : path.relative(ROOT, resourcePath).replace(/^src[\\/]/, ""))
    .replace(/\.module\.css$/, "")
    .replace(/[\\/]/g, "-")
    .replace(/[^a-zA-Z0-9_-]/g, "-");
  return `${scope}__${localName}`;
};

module.exports = { localIdent, ROOT };
