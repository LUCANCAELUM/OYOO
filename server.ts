import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { verifyText, traceText, emitTarget, gcSim } from "./src/oyoo/oracle";
import { runAllCodexTests } from "./src/oyoo/testSuite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "1mb" }));

  // API Routes for Abuya Oracle & Codex Suite
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", runtime: "ABUYA Divine Runtime" });
  });

  app.post("/api/oracle/verify", (req, res) => {
    const code = typeof req.body?.code === "string" ? req.body.code : "";
    const findings = verifyText(code);
    res.json({
      ok: findings.length === 0,
      findings,
    });
  });

  app.post("/api/oracle/trace", (req, res) => {
    const code = typeof req.body?.code === "string" ? req.body.code : "";
    const scope = req.body?.scope === "mesh" ? "mesh" : "local";
    const lines = traceText(code, scope);
    res.json({ lines });
  });

  app.post("/api/oracle/emit", (req, res) => {
    const code = typeof req.body?.code === "string" ? req.body.code : "";
    const target = ["mir", "wasm", "abyc", "dot"].includes(req.body?.target)
      ? (req.body.target as "mir" | "wasm" | "abyc" | "dot")
      : "mir";
    const output = emitTarget(code, target);
    res.json({ target, output });
  });

  app.post("/api/oracle/gc-sim", (req, res) => {
    const rawNodes = Number(req.body?.nodes ?? 100);
    const nodes = Number.isFinite(rawNodes)
      ? Math.max(1, Math.min(2000, Math.floor(rawNodes)))
      : 100;
    const result = gcSim(nodes);
    res.json(result);
  });

  app.get("/api/tests", (_req, res) => {
    const results = runAllCodexTests();
    res.json({
      total: results.length,
      passed: results.filter((r) => r.passed).length,
      results,
    });
  });

  const distPath = path.resolve(__dirname, "dist");
  const isProd = process.env.NODE_ENV === "production" && fs.existsSync(distPath);

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ABUYA Divine Runtime server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
