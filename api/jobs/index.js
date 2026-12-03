export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const runnerUrl = process.env.RUNNER_URL?.replace(/\/+$/, "");
  const apiKey = process.env.RUNNER_API_KEY;

  if (!runnerUrl || !apiKey) {
    return res.status(503).json({
      error: "The BrowserSim runner is not connected. Configure RUNNER_URL and RUNNER_API_KEY in Vercel project environment variables."
    });
  }

  try {
    const upstream = await fetch(`${runnerUrl}/api/jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(req.body || {})
    });

    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    return res.send(body);
  } catch {
    return res.status(502).json({ error: "Could not reach the BrowserSim runner. Check that the runner is online and RUNNER_URL is correct." });
  }
}
