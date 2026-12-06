// Small helpers shared by the API functions. Files under api/_lib are not
// exposed as routes by Vercel (the leading underscore keeps them private).
// They use only Node's built-in request/response API, so the same handlers run
// on Vercel and inside the Vite dev server (see vite.config.js).

export function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

export function methodNotAllowed(res, allowed) {
  res.setHeader("Allow", allowed.join(", "));
  send(res, 405, { error: `Use ${allowed.join(" or ")}.` });
}

// Vercel parses JSON bodies into req.body; fall back to reading the stream.
export async function readBody(req) {
  if (req.body !== undefined) {
    return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  }
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 100_000) throw new Error("Body too large");
  }
  return raw ? JSON.parse(raw) : {};
}
