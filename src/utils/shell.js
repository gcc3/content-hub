// public/index.html links global.css, main.css and main.js relatively, which
// lands on the site root from /pob but on /docs/ from /docs/abc. A page or a
// note folder served deeper than one segment gets the HTML with those links
// walked back up to the root. depth is the number of segments in its path.
const relinkShell = (html, depth) => (depth > 1
  ? html.replace(/(href|src)="(?:\.\/)?(global\.css|main\.css|main\.js)"/g, `$1="${'../'.repeat(depth - 1)}$2"`)
  : html);

module.exports = { relinkShell };
