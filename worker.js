/**
 * Serve the website from Cloudflare Static Assets and implement HTTP byte
 * ranges for video files. Cloudflare Static Assets currently serves a full
 * 200 response for Range requests; many HTML5 video players expect 206.
 */

function addHeader(response, name, value) {
  const headers = new Headers(response.headers);
  headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function rangeNotSatisfiable(size) {
  return new Response(null, {
    status: 416,
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes */${size}`
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Only video URLs need the custom range handler. Everything else is
    // served directly by Cloudflare Static Assets.
    if (!url.pathname.startsWith("/assets/videos/")) {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD" }
      });
    }

    if (request.method === "HEAD") {
      const headResponse = await env.ASSETS.fetch(request);
      const headers = new Headers(headResponse.headers);
      headers.set("Accept-Ranges", "bytes");
      return new Response(null, {
        status: headResponse.status,
        statusText: headResponse.statusText,
        headers
      });
    }

    const rangeHeader = request.headers.get("Range");

    // Fetch the complete asset without forwarding Range. The Worker then
    // returns only the requested byte slice with a proper 206 response.
    const assetRequestHeaders = new Headers(request.headers);
    assetRequestHeaders.delete("Range");
    assetRequestHeaders.delete("If-Range");

    const assetResponse = await env.ASSETS.fetch(
      new Request(request.url, {
        method: "GET",
        headers: assetRequestHeaders
      })
    );

    // Preserve normal missing-file/error responses (e.g. a 404).
    if (!assetResponse.ok) {
      return assetResponse;
    }

    if (!rangeHeader) {
      return addHeader(assetResponse, "Accept-Ranges", "bytes");
    }

    // This implementation supports the single byte range used by browsers
    // for HTML5 video playback (e.g. "bytes=0-" or "bytes=1000-1999").
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (!match) {
      const fullSize = Number(assetResponse.headers.get("Content-Length"));
      return rangeNotSatisfiable(Number.isFinite(fullSize) ? fullSize : 0);
    }

    const fullBody = await assetResponse.arrayBuffer();
    const totalSize = fullBody.byteLength;

    if (totalSize === 0) {
      return rangeNotSatisfiable(0);
    }

    let start;
    let end;

    if (match[1] === "") {
      // Suffix range, for example: bytes=-500
      const suffixLength = Number(match[2]);
      if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
        return rangeNotSatisfiable(totalSize);
      }
      start = Math.max(totalSize - suffixLength, 0);
      end = totalSize - 1;
    } else {
      start = Number(match[1]);
      end = match[2] === "" ? totalSize - 1 : Number(match[2]);
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start || start >= totalSize) {
        return rangeNotSatisfiable(totalSize);
      }
      end = Math.min(end, totalSize - 1);
    }

    const partialBody = fullBody.slice(start, end + 1);
    const headers = new Headers(assetResponse.headers);
    headers.set("Content-Type", "video/mp4");
    headers.set("Accept-Ranges", "bytes");
    headers.set("Content-Length", String(partialBody.byteLength));
    headers.set("Content-Range", `bytes ${start}-${end}/${totalSize}`);
    headers.delete("Content-Encoding");
    headers.delete("Transfer-Encoding");

    return new Response(partialBody, {
      status: 206,
      statusText: "Partial Content",
      headers
    });
  }
};
