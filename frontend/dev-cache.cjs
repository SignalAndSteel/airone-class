"use strict";

// Next's dev server marks chunks `no-cache, must-revalidate`. Cloudflare treats
// that as cacheable and rewrites it to a four-hour browser max-age, so the
// tunnel keeps serving stale JavaScript after a hot reload. `no-store` is
// passed through, which is what the HTML responses already use.
const http = require("node:http");
const original = http.ServerResponse.prototype.setHeader;

http.ServerResponse.prototype.setHeader = function (name, value) {
  if (String(name).toLowerCase() === "cache-control") {
    original.call(this, "CDN-Cache-Control", "no-store");
    original.call(this, "Cloudflare-CDN-Cache-Control", "no-store");
    return original.call(this, name, "private, no-store");
  }
  return original.call(this, name, value);
};
