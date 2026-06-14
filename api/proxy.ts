import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const backendUrl = process.env.BACKEND_URL || "http://localhost:3000";
  
  // Clean path to prevent double slashes
  const path = req.url?.startsWith('/') ? req.url : `/${req.url}`;
  const url = `${backendUrl.replace(/\/$/, '')}${path}`;
  
  console.log(`🔀 Proxying request to: ${url}`);

  try {
    const headers: Record<string, string> = {};
    
    // Copy all request headers
    Object.entries(req.headers).forEach(([key, value]) => {
      if (value && key !== 'host') {
        headers[key] = Array.isArray(value) ? value.join(', ') : String(value);
      }
    });

    // Bypass warning reminders on free tunnels (Localtunnel & ngrok)
    headers['bypass-tunnel-reminder'] = 'true';
    headers['ngrok-skip-browser-warning'] = 'true';


    const fetchOptions: RequestInit = {
      method: req.method,
      headers: headers,
    };

    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
      fetchOptions.body = typeof req.body === 'object' ? JSON.stringify(req.body) : req.body;
    }

    const response = await fetch(url, fetchOptions);

    // Filter and copy response headers safely
    const headersToIgnore = [
      'connection',
      'keep-alive',
      'transfer-encoding',
      'content-encoding',
      'content-length',
      'host'
    ];

    response.headers.forEach((value, key) => {
      if (!headersToIgnore.includes(key.toLowerCase())) {
        res.setHeader(key, value);
      }
    });

    res.status(response.status);

    // If it is binary audio, stream it properly
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("audio/") || contentType.includes("octet-stream") || contentType.includes("wav")) {
      const arrayBuffer = await response.arrayBuffer();
      res.setHeader("Content-Length", String(arrayBuffer.byteLength));
      return res.send(Buffer.from(arrayBuffer));
    }

    const text = await response.text();
    return res.send(text);
  } catch (err: any) {
    console.error("❌ Proxy redirection error:", err);
    return res.status(502).json({ 
      success: false, 
      error: `Could not connect to backend server at ${url}. Technical error: ${err.message}. Please make sure your tunnel is open and BACKEND_URL is set in Vercel.`
    });
  }
}
