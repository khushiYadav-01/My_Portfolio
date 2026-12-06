import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// In development, serve the files in api/ exactly the way Vercel does in
// production: /api/contact -> api/contact.js. No separate backend needed.
function vercelApi() {
  return {
    name: "vercel-api-dev",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const match = req.url.match(/^\/api\/([a-z0-9-]+)\/?(?:\?.*)?$/i);
        if (!match) return next();
        try {
          const mod = await server.ssrLoadModule(`/api/${match[1]}.js`);
          await mod.default(req, res);
        } catch (err) {
          if (err?.code === "ERR_LOAD_URL" || /Failed to load url/.test(err?.message)) {
            res.statusCode = 404;
            return res.end(JSON.stringify({ error: "Not found." }));
          }
          server.ssrFixStacktrace(err);
          console.error(err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "Server error." }));
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  // Make .env / .env.local values (e.g. RESEND_API_KEY) visible to the API in dev.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    plugins: [react(), vercelApi()],
    server: { port: 5173 }
  };
});
