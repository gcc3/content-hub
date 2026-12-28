const path = require("path");
const { ROOT, pageOf } = require("./pages");

// Where an imported image lands in the built site. The source lives with the
// page that shows it — <page>/assets/… — and is served from /assets/<slug>/…,
// the assets segment folded away. Webpack names the emitted file through here
// and the prerender names the URL through here, so the address a crawler reads
// is the address the bundle uses.
const assetPath = (filename) => {
  const file = path.resolve(ROOT, filename);
  const page = pageOf(file);
  if (!page) {
    // Not a page asset; the bare file name is all there is to say.
    return `assets/${path.basename(file)}`;
  }
  const parts = page.relative.split(path.sep).filter((part) => part !== "assets");
  return ["assets", page.slug, ...parts].join("/");
};

module.exports = { assetPath };
