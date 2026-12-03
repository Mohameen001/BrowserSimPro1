export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const runnerUrl = process.env.RUNNER_URL?.replace(/\/+$/, "");
  const apiKey = process.env.RUNNER_API_KEY;
  const id = req.query.id;

  if (!runnerUrl || !apiKey) {
    return res.status(503).json({ error: "The BrowserSim runner is not connected. Configure RUNNER_URL and RUNNER_API_KEY in Vercel." });
  }

  try {
    const upstream = await fetch(`${runnerUrl}/api/jobs/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    return res.send(body);
  } catch {
    return res.status(502).json({ error: "Could not reach the BrowserSim runner." });
  }
}
