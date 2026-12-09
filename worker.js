/**
 * Cloudflare Worker for the Mr. Hahakaar media kit.
 *
 * Cloudflare Workers Static Assets currently returns the complete file with
 * 200 OK for Range requests. Some HTML5 video players need 206 Partial Content.
 * This Worker handles single byte-range requests for MP4 files and delegates
 * every other request to the static asset binding.
 */

function withHeaders(response, updates) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(updates)) {
    headers.set(name, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function rangeNotSatisfiable(totalSize) {
  return new Response(null, {
    status: 416,
    statusText: "Range Not Satisfiable",
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes */${totalSize}`,
      "Content-Length": "0",
      "Content-Type": "video/mp4"
    }
  });
}

function ifRangeMatches(ifRange, headers) {
  if (!ifRange) return true;

  // If-Range entity tags must be strong validators.
  if (ifRange.startsWith('W/')) return false;
  if (ifRange.startsWith('"')) {
    const etag = headers.get("ETag");
    return Boolean(etag && !etag.startsWith('W/') && etag === ifRange);
  }

  // If-Range can also contain an HTTP date.
  const requestedDate = Date.parse(ifRange);
  const modifiedDate = Date.parse(headers.get("Last-Modified") || "");
  return Number.isFinite(requestedDate) &&
    Number.isFinite(modifiedDate) &&
    modifiedDate <= requestedDate;
}

function parseSingleByteRange(value, totalSize) {
  // Multiple ranges are deliberately ignored; returning the full 200 response
  // is valid and avoids multipart/byteranges complexity for ordinary video use.
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return { kind: "ignore" };

  let start;
  let end;

  if (!match[1]) {
    const suffixLength = Number(match[2]);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0 || totalSize === 0) {
      return { kind: "unsatisfiable" };
    }
    start = Math.max(totalSize - suffixLength, 0);
    end = totalSize - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : totalSize - 1;

    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
        start < 0 || end < start || start >= totalSize) {
      return { kind: "unsatisfiable" };
    }
    end = Math.min(end, totalSize - 1);
  }

  if (totalSize === 0) return { kind: "unsatisfiable" };
  return { kind: "range", start, end };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isMp4 = url.pathname.startsWith("/assets/videos/") &&
      url.pathname.toLowerCase().endsWith(".mp4");

    if (!isMp4) {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { "Allow": "GET, HEAD" }
      });
    }

    // Fetch the whole static asset first. The Worker slices it only when a
    // browser asks for a byte range. The clips in this project are ~12 MB and
    // ~2 MB, so buffering either one is comfortably small for a Worker.
    const assetHeaders = new Headers(request.headers);
    assetHeaders.delete("Range");
    assetHeaders.delete("If-Range");

    const assetRequest = new Request(request.url, {
      method: request.method,
      headers: assetHeaders
    });
    const assetResponse = await env.ASSETS.fetch(assetRequest);

    if (!assetResponse.ok) {
      return assetResponse;
    }

    const responseHeaders = new Headers(assetResponse.headers);
    responseHeaders.set("Accept-Ranges", "bytes");
    if (!responseHeaders.has("Content-Type")) {
      responseHeaders.set("Content-Type", "video/mp4");
    }

    if (request.method === "HEAD") {
      return new Response(null, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers: responseHeaders
      });
    }

    const rangeHeader = request.headers.get("Range");
    if (!rangeHeader || !ifRangeMatches(request.headers.get("If-Range"), responseHeaders)) {
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers: responseHeaders
      });
    }

    const fullBody = await assetResponse.arrayBuffer();
    const totalSize = fullBody.byteLength;
    const parsed = parseSingleByteRange(rangeHeader, totalSize);

    if (parsed.kind === "ignore") {
      responseHeaders.set("Content-Length", String(totalSize));
      return new Response(fullBody, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers: responseHeaders
      });
    }

    if (parsed.kind === "unsatisfiable") {
      return rangeNotSatisfiable(totalSize);
    }

    const partialBody = fullBody.slice(parsed.start, parsed.end + 1);
    responseHeaders.set("Content-Length", String(partialBody.byteLength));
    responseHeaders.set("Content-Range", `bytes ${parsed.start}-${parsed.end}/${totalSize}`);
    responseHeaders.delete("Content-Encoding");
    responseHeaders.delete("Transfer-Encoding");

    return new Response(partialBody, {
      status: 206,
      statusText: "Partial Content",
      headers: responseHeaders
    });
  }
};
