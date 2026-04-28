
addEventListener("fetch", (event) => event.respondWith(handleRequest(event)));

async function handleRequest(event) {
  const req = event.request;
  
  const STRIP_HEADERS = [
    "host", "connection", "keep-alive", "proxy-authenticate", 
    "proxy-authorization", "te", "trailer", "transfer-encoding", 
    "upgrade", "forwarded"
  ];

  const newHeaders = new Headers();
  for (const [k, v] of req.headers) {
    if (!STRIP_HEADERS.includes(k.toLowerCase()) && !k.startsWith("x-fastly-")) {
      newHeaders.set(k, v);
    }
  }

  try {
    return await fetch(req.url, {
      method: req.method,
      headers: newHeaders,
      body: req.method !== "GET" && req.method !== "HEAD" ? req.body : undefined,
      backend: "origin_server", 
    });
  } catch (e) {
    return new Response("Error connecting to origin: " + e.message, { status: 502 });
  }
}
