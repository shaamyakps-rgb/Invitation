// Refresh static link-preview metadata after editing config.js.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "config.js"), "utf8"), context);
const c = context.window.BLOOM;
const escape = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const preview = c.siteUrl ? new URL(c.assets.preview, c.siteUrl.replace(/\/$/, "") + "/").href : c.assets.preview;
const file = path.join(root, "index.html");
let html = fs.readFileSync(file, "utf8");
html = html.replace(/<title>.*?<\/title>/, "<title>" + escape(c.title) + "</title>");
for (const [key, value] of [["og:title", c.title], ["og:description", c.tagline], ["og:image", preview]]) {
  const re = new RegExp('(<meta property="' + key + '" content=")[^"]*(">)');
  html = html.replace(re, (_, a, b) => a + escape(value) + b);
}
fs.writeFileSync(file, html);
console.log("Updated static preview metadata in index.html.");
if (!c.siteUrl) console.log("Set siteUrl in config.js for an absolute social preview URL.");
