const hits = new Map();

export function isRateLimited(req, res, name, limit, windowMs = 60_000) {
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "unknown";
  const key = `${name}:${ip}`;
  const now = Date.now();

  // Drop expired entries so the map doesn't keep growing
  if (hits.size > 1000) {
    for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
  }

  let entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    hits.set(key, entry);
  }
  entry.count++;

  if (entry.count <= limit) return false;

  res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
  res.status(429).json({ error: "Too many requests. Please try again shortly." });
  return true;
}