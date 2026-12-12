export const runtime = "nodejs";

/**
 * Server-side JSON-RPC proxy used ONLY in local demo mode.
 *
 * The browser calls this route with a RELATIVE url (/api/rpc); the Next.js
 * server forwards to the local Hardhat node. This keeps the preview working
 * without exposing localhost to browser code.
 *
 * Set RPC_BACKEND_URL to point at any JSON-RPC endpoint (default 127.0.0.1:8545).
 */
const BACKEND = process.env.RPC_BACKEND_URL || "http://127.0.0.1:8545";

async function proxy(request) {
  try {
    const body = await request.text();
    const res = await fetch(BACKEND, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "rpc-proxy-unreachable", detail: String(err) }),
      { status: 502, headers: { "content-type": "application/json" } }
    );
  }
}

export async function POST(request) {
  return proxy(request);
}

export async function GET(request) {
  return proxy(request);
}
