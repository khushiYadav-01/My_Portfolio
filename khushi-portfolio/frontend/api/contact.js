import { send, methodNotAllowed, readBody } from "./_lib/http.js";

// POST /api/contact  { name, email, message }
// Vercel has no writable disk, so instead of saving messages to a file this
// emails them to you through Resend (https://resend.com, free tier).
//
// Environment variables (set them in Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY    required in production
//   CONTACT_TO_EMAIL  where messages go (defaults to the address below)
//   CONTACT_FROM      sender; keep the default until you verify your own domain in Resend
const DEFAULT_TO = "heyitskhushi.yadav@gmail.com";
const DEFAULT_FROM = "Portfolio Contact <onboarding@resend.dev>";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  let body;
  try {
    body = await readBody(req);
  } catch {
    return send(res, 400, { error: "Invalid request body." });
  }

  // Hidden "company" field: real visitors never see it, simple bots fill it in.
  if (body.company) return send(res, 200, { ok: true });

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!name || !email || !message) {
    return send(res, 400, { error: "Name, email and message are required." });
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return send(res, 400, { error: "Please enter a valid email address." });
  }
  if (name.length > 100 || message.length > 5000) {
    return send(res, 400, { error: "That message is too long." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Local development without a key: show the message in the terminal instead.
    if (!process.env.VERCEL) {
      console.log("\n[contact] new message (set RESEND_API_KEY to email it):", { name, email, message });
      return send(res, 200, { ok: true });
    }
    console.error("contact: RESEND_API_KEY is not set");
    return send(res, 503, { error: "The contact form isn't set up yet. Please email me directly." });
  }

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || DEFAULT_FROM,
        to: [process.env.CONTACT_TO_EMAIL || DEFAULT_TO],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`
      })
    });
    if (!r.ok) {
      console.error("contact: Resend error", r.status, await r.text());
      return send(res, 502, { error: "Couldn't send right now. Please email me directly." });
    }
    send(res, 200, { ok: true });
  } catch (err) {
    console.error("contact:", err);
    send(res, 502, { error: "Couldn't send right now. Please email me directly." });
  }
}
