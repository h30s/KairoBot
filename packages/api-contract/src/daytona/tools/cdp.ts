import type { Sandbox } from "@daytona/sdk/v2";

export { persistScreenshotBuffer } from "./screenshot.js";

export interface LivePageContent {
  url: string;
  title: string;
  text: string;
  links: Array<{ text: string; href: string }>;
}

function buildExtractPyScript(maxChars: number): string {
  const safeMax = Math.max(500, Math.min(20000, Math.floor(maxChars)));
  return `python3 - <<'PYEOF'
import base64, hashlib, json, os, socket, struct, urllib.request
from urllib.parse import urlparse

def ws_eval(ws_url, expr):
    u = urlparse(ws_url)
    host = u.hostname or "127.0.0.1"
    port = u.port or 9222
    path = u.path + (("?" + u.query) if u.query else "")
    s = socket.create_connection((host, port), timeout=5)
    key = base64.b64encode(os.urandom(16)).decode()
    req = (
        f"GET {path} HTTP/1.1\\r\\n"
        f"Host: {host}:{port}\\r\\n"
        f"Upgrade: websocket\\r\\n"
        f"Connection: Upgrade\\r\\n"
        f"Sec-WebSocket-Key: {key}\\r\\n"
        f"Sec-WebSocket-Version: 13\\r\\n\\r\\n"
    )
    s.sendall(req.encode())
    buf = b""
    while b"\\r\\n\\r\\n" not in buf:
        chunk = s.recv(4096)
        if not chunk:
            break
        buf += chunk
    header_end = buf.index(b"\\r\\n\\r\\n") + 4
    extra = buf[header_end:]

    payload = json.dumps({
        "id": 1,
        "method": "Runtime.evaluate",
        "params": {"expression": expr, "returnByValue": True, "awaitPromise": True}
    }).encode("utf-8")
    mask = os.urandom(4)
    head = bytearray([0x81])
    n = len(payload)
    if n < 126:
        head.append(0x80 | n)
    elif n < 65536:
        head.append(0x80 | 126)
        head.extend(struct.pack("!H", n))
    else:
        head.append(0x80 | 127)
        head.extend(struct.pack("!Q", n))
    head.extend(mask)
    masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
    s.sendall(bytes(head) + masked)

    data = bytearray(extra)
    def recv_exact(k):
        while len(data) < k:
            chunk = s.recv(8192)
            if not chunk:
                raise EOFError()
            data.extend(chunk)
        out = bytes(data[:k])
        del data[:k]
        return out

    try:
        while True:
            b1, b2 = recv_exact(2)
            ln = b2 & 0x7F
            if ln == 126:
                ln = struct.unpack("!H", recv_exact(2))[0]
            elif ln == 127:
                ln = struct.unpack("!Q", recv_exact(8))[0]
            if b2 & 0x80:
                m = recv_exact(4)
                raw = bytes(b ^ m[i % 4] for i, b in enumerate(recv_exact(ln)))
            else:
                raw = recv_exact(ln)
            opcode = b1 & 0x0F
            if opcode == 0x8:
                break
            if opcode != 0x1:
                continue
            msg = json.loads(raw.decode("utf-8", "replace"))
            if msg.get("id") == 1:
                return msg.get("result", {}).get("result", {}).get("value")
    finally:
        s.close()
    return None

try:
    with urllib.request.urlopen("http://127.0.0.1:9222/json/list", timeout=3) as resp:
        tabs = json.loads(resp.read().decode("utf-8", "replace"))
    page = next((t for t in tabs if t.get("type") == "page" and t.get("url", "").startswith("http")), None)
    if not page:
        page = next((t for t in tabs if t.get("type") == "page"), None)
    if not page or not page.get("webSocketDebuggerUrl"):
        print(json.dumps({"error": "no_cdp_tab"}))
    else:
        expr = r'''(() => {
  const txt = (document.body?.innerText || "").replace(/\\r/g, "").replace(/[ \\t]+/g, " ").replace(/\\n{3,}/g, "\\n\\n").trim();
  const seen = new Set();
  const links = [];
  for (const a of document.querySelectorAll("a[href]")) {
    const href = a.href || "";
    if (!href.startsWith("http") || seen.has(href)) continue;
    const text = (a.innerText || a.getAttribute("title") || a.getAttribute("aria-label") || "").replace(/\\s+/g, " ").trim().slice(0, 120);
    if (!text) continue;
    seen.add(href);
    links.push({ text, href });
    if (links.length >= 25) break;
  }
  return { url: location.href, title: document.title || "", text: txt.slice(0, ${safeMax}), links };
})()'''
        val = ws_eval(page["webSocketDebuggerUrl"], expr)
        print(json.dumps(val or {"error": "empty_eval"}))
except Exception as e:
    print(json.dumps({"error": str(e)}))
PYEOF`;
}

function buildNavigatePyScript(url: string): string {
  const urlJson = JSON.stringify(url);
  return `python3 - <<'PYEOF'
import base64, json, os, socket, struct, urllib.request
from urllib.parse import urlparse

def ws_send(ws_url, method, params):
    u = urlparse(ws_url)
    host = u.hostname or "127.0.0.1"
    port = u.port or 9222
    path = u.path + (("?" + u.query) if u.query else "")
    s = socket.create_connection((host, port), timeout=5)
    key = base64.b64encode(os.urandom(16)).decode()
    s.sendall((
        f"GET {path} HTTP/1.1\\r\\nHost: {host}:{port}\\r\\nUpgrade: websocket\\r\\n"
        f"Connection: Upgrade\\r\\nSec-WebSocket-Key: {key}\\r\\nSec-WebSocket-Version: 13\\r\\n\\r\\n"
    ).encode())
    buf = b""
    while b"\\r\\n\\r\\n" not in buf:
        c = s.recv(4096)
        if not c: break
        buf += c
    payload = json.dumps({"id": 1, "method": method, "params": params}).encode()
    mask = os.urandom(4)
    head = bytearray([0x81])
    n = len(payload)
    if n < 126: head.append(0x80 | n)
    elif n < 65536: head.append(0x80 | 126); head.extend(struct.pack("!H", n))
    else: head.append(0x80 | 127); head.extend(struct.pack("!Q", n))
    head.extend(mask)
    s.sendall(bytes(head) + bytes(b ^ mask[i % 4] for i, b in enumerate(payload)))
    try:
        s.recv(4096)
    except Exception:
        pass
    s.close()

try:
    with urllib.request.urlopen("http://127.0.0.1:9222/json/list", timeout=2) as resp:
        tabs = json.loads(resp.read().decode("utf-8", "replace"))
    page = next((t for t in tabs if t.get("type") == "page"), None)
    if page and page.get("webSocketDebuggerUrl"):
        ws_send(page["webSocketDebuggerUrl"], "Page.navigate", {"url": ${urlJson}})
        print("CDP_NAVIGATED")
    else:
        print("NO_CDP_TAB")
except Exception:
    print("NO_CDP")
PYEOF`;
}

export async function navigateExistingCdpTab(
  sandbox: Sandbox,
  url: string,
): Promise<boolean> {
  try {
    const res = await sandbox.process.run(buildNavigatePyScript(url), {
      timeoutSeconds: 10,
    });
    return res.output?.includes("CDP_NAVIGATED") ?? false;
  } catch {
    return false;
  }
}

export async function extractLiveBrowserPage(
  sandbox: Sandbox,
  maxChars = 8000,
): Promise<LivePageContent | null> {
  try {
    const res = await sandbox.process.run(buildExtractPyScript(maxChars), {
      timeoutSeconds: 15,
    });
    const raw = (res.output || "").trim();
    const lastLine = raw.split("\n").pop() || "";
    const parsed = JSON.parse(lastLine);
    if (!parsed || parsed.error) {
      return null;
    }
    return {
      url: String(parsed.url || ""),
      title: String(parsed.title || ""),
      text: String(parsed.text || ""),
      links: Array.isArray(parsed.links) ? parsed.links : [],
    };
  } catch {
    return null;
  }
}
