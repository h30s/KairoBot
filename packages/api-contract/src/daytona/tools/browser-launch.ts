import type { Sandbox } from "@daytona/sdk/v2";

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

const DETECT_BROWSER_CMD =
  "command -v google-chrome || command -v chromium-browser || command -v chromium || command -v firefox || command -v firefox-esr || true";

const INSTALL_BROWSER_CMD =
  "DEBIAN_FRONTEND=noninteractive sh -c 'if command -v apt-get >/dev/null 2>&1; then apt-get update -qq && (apt-get install -y -qq --no-install-recommends chromium || apt-get install -y -qq --no-install-recommends firefox-esr); fi'";

const CDP_FLAGS =
  "--no-sandbox --disable-dev-shm-usage --disable-gpu --no-first-run --start-maximized --remote-debugging-port=9222 --remote-debugging-address=127.0.0.1 --force-renderer-accessibility";

export async function ensureAndLaunchBrowser(
  sandbox: Sandbox,
  url: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const detectRes = await sandbox.process
    .run(DETECT_BROWSER_CMD, { timeoutSeconds: 15 })
    .catch(() => ({ exitCode: 1, output: "" }));

  let hasBrowser = Boolean(detectRes.output?.trim());
  if (!hasBrowser) {
    const installRes = await sandbox.process
      .run(INSTALL_BROWSER_CMD, { timeoutSeconds: 180 })
      .catch(() => ({ exitCode: 1, output: "" }));
    const recheck = await sandbox.process
      .run(DETECT_BROWSER_CMD, { timeoutSeconds: 15 })
      .catch(() => ({ exitCode: 1, output: "" }));
    hasBrowser = Boolean(recheck.output?.trim());
    if (!hasBrowser && installRes.exitCode !== 0) {
      return {
        ok: false,
        error: `No browser is installed in the Daytona sandbox and auto-install failed: ${installRes.output?.slice(0, 300) || "unknown error"}`,
      };
    }
  }

  const quotedUrl = shellQuote(url);
  const launchCmd = `sh -c '
XDISP=$(ls /tmp/.X11-unix/ 2>/dev/null | sed -n "s/^X\\([0-9][0-9]*\\)$/\\:\\1/p" | head -n 1)
export DISPLAY="\${XDISP:-:99}"
nohup sh -c "
if command -v google-chrome >/dev/null 2>&1; then
  exec google-chrome ${CDP_FLAGS} ${quotedUrl}
elif command -v chromium-browser >/dev/null 2>&1; then
  exec chromium-browser ${CDP_FLAGS} ${quotedUrl}
elif command -v chromium >/dev/null 2>&1; then
  exec chromium ${CDP_FLAGS} ${quotedUrl}
elif command -v firefox >/dev/null 2>&1; then
  exec firefox ${quotedUrl}
elif command -v firefox-esr >/dev/null 2>&1; then
  exec firefox-esr ${quotedUrl}
elif command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open ${quotedUrl}
fi
" >/tmp/browser.log 2>&1 </dev/null &
'`;
  await sandbox.process.run(launchCmd, { timeoutSeconds: 15 }).catch(() => {});
  return { ok: true };
}
