import { readFile } from "node:fs/promises";
import { send, methodNotAllowed } from "./_lib/http.js";

// GET /api/projects             -> all projects
// GET /api/projects?category=x  -> projects in one category
// GET /api/projects?id=2        -> a single project
// Projects live in data/projects.json: edit that file and redeploy to change them.
const DATA_URL = new URL("../data/projects.json", import.meta.url);

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const projects = JSON.parse(await readFile(DATA_URL, "utf-8"));
    const { searchParams } = new URL(req.url, "http://localhost");
    const id = searchParams.get("id");
    const category = searchParams.get("category");

    if (id) {
      const project = projects.find((p) => String(p.id) === id);
      return project ? send(res, 200, project) : send(res, 404, { error: "Project not found." });
    }

    const result =
      category && category !== "all" ? projects.filter((p) => p.category === category) : projects;
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
    send(res, 200, result);
  } catch (err) {
    console.error("projects:", err);
    send(res, 500, { error: "Could not load projects." });
  }
}
