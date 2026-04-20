const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const port = process.env.PORT || 4173;
const host = "127.0.0.1";
const root = __dirname;
const defaultAppPassword = "MijnCBMenik01!";
const appPassword = process.env.APP_PASSWORD || defaultAppPassword;
const sessionSecret = crypto.randomBytes(32).toString("hex");
const authCookieName = "woodloop_auth";
const sessionMaxAgeSeconds = 60 * 60 * 8;
const loginWindowMs = 15 * 60 * 1000;
const maxLoginAttempts = 5;
const loginAttempts = new Map();
const secureDataDir = path.join(root, ".app-data");
const secureStatePath = path.join(secureDataDir, "finance-state.enc");
const dataEncryptionKey = crypto.scryptSync(appPassword, "wood-loop-finance-data", 32);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
};

const loginPage = `<!DOCTYPE html>
<html lang="nl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Wood Loop Login</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f4efe6;
        --panel: rgba(255, 251, 245, 0.96);
        --border: rgba(102, 72, 44, 0.14);
        --text: #1c1914;
        --muted: #6e645a;
        --accent: #a14f2a;
        --accent-dark: #6f3216;
        --shadow: 0 18px 60px rgba(75, 49, 28, 0.12);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        font-family: Georgia, "Times New Roman", serif;
        color: var(--text);
        background:
          radial-gradient(circle at top left, rgba(161, 79, 42, 0.18), transparent 30%),
          radial-gradient(circle at top right, rgba(47, 106, 74, 0.12), transparent 25%),
          linear-gradient(180deg, #f8f3eb 0%, var(--bg) 100%);
      }
      .login-card {
        width: min(460px, 100%);
        padding: 28px;
        border-radius: 28px;
        background: var(--panel);
        border: 1px solid var(--border);
        box-shadow: var(--shadow);
      }
      .eyebrow {
        margin: 0 0 8px;
        text-transform: uppercase;
        letter-spacing: 0.16em;
        font-size: 0.75rem;
        color: var(--accent);
      }
      h1 {
        margin: 0;
        font-size: clamp(2rem, 5vw, 2.8rem);
        line-height: 1;
      }
      p {
        color: var(--muted);
        line-height: 1.5;
      }
      form {
        display: grid;
        gap: 14px;
        margin-top: 18px;
      }
      label {
        font-size: 0.92rem;
        color: var(--muted);
      }
      input {
        width: 100%;
        margin-top: 6px;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid rgba(102, 72, 44, 0.18);
        font: inherit;
      }
      button {
        border: 0;
        border-radius: 999px;
        background: var(--accent);
        color: #fffdf8;
        padding: 12px 16px;
        font: inherit;
        cursor: pointer;
      }
      button:hover { background: var(--accent-dark); }
      .error {
        min-height: 1.25rem;
        color: #9e3c30;
        font-size: 0.92rem;
      }
    </style>
  </head>
  <body>
    <main class="login-card">
      <p class="eyebrow">Beveiligde app</p>
      <h1>Wood Loop Finance Prognose</h1>
      <p>Voer het wachtwoord in om de lokale prognose-app te openen.</p>
      <form id="login-form">
        <label>
          Wachtwoord
          <input id="password" type="password" autocomplete="current-password" required />
        </label>
        <button type="submit">Open app</button>
        <div id="error" class="error" aria-live="polite"></div>
      </form>
    </main>
    <script>
      const form = document.getElementById("login-form");
      const passwordInput = document.getElementById("password");
      const errorEl = document.getElementById("error");
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        errorEl.textContent = "";
        const response = await fetch("/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: passwordInput.value }),
        });
        if (response.ok) {
          window.location.href = "/";
          return;
        }
        errorEl.textContent = "Onjuist wachtwoord.";
        passwordInput.select();
      });
      passwordInput.focus();
    </script>
  </body>
</html>`;

function resolvePath(urlPath) {
  const cleanPath = urlPath === "/" ? "/index.html" : urlPath;
  const normalized = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, "");
  return path.join(root, normalized);
}

function parseCookies(cookieHeader = "") {
  return cookieHeader
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce((cookies, part) => {
      const separatorIndex = part.indexOf("=");
      if (separatorIndex === -1) {
        return cookies;
      }
      const key = part.slice(0, separatorIndex);
      const value = decodeURIComponent(part.slice(separatorIndex + 1));
      cookies[key] = value;
      return cookies;
    }, {});
}

function setSecurityHeaders(res) {
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
}

function getClientIdentifier(req) {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (typeof forwardedFor === "string" && forwardedFor.trim()) {
    return forwardedFor.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

function getLoginAttemptEntry(clientId) {
  const currentTime = Date.now();
  const existing = loginAttempts.get(clientId);
  if (!existing || currentTime - existing.firstAttemptAt > loginWindowMs) {
    const fresh = { count: 0, firstAttemptAt: currentTime };
    loginAttempts.set(clientId, fresh);
    return fresh;
  }
  return existing;
}

function hasTooManyLoginAttempts(req) {
  const entry = getLoginAttemptEntry(getClientIdentifier(req));
  return entry.count >= maxLoginAttempts;
}

function registerFailedLoginAttempt(req) {
  const entry = getLoginAttemptEntry(getClientIdentifier(req));
  entry.count += 1;
}

function clearLoginAttempts(req) {
  loginAttempts.delete(getClientIdentifier(req));
}

function createSessionValue() {
  const payload = JSON.stringify({
    issuedAt: Date.now(),
    expiresAt: Date.now() + sessionMaxAgeSeconds * 1000,
  });
  const signature = crypto.createHmac("sha256", sessionSecret).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64url")}.${signature}`;
}

function isValidSession(value) {
  if (!value || !value.includes(".")) {
    return false;
  }
  const [encodedPayload, signature] = value.split(".");
  const payload = Buffer.from(encodedPayload, "base64url").toString("utf8");
  if (!payload || !signature) {
    return false;
  }
  const expected = crypto.createHmac("sha256", sessionSecret).update(payload).digest("hex");
  const givenBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  if (givenBuffer.length !== expectedBuffer.length) {
    return false;
  }
  if (!crypto.timingSafeEqual(givenBuffer, expectedBuffer)) {
    return false;
  }
  try {
    const parsedPayload = JSON.parse(payload);
    return Number(parsedPayload.expiresAt) > Date.now();
  } catch (error) {
    return false;
  }
}

function isAuthorized(req) {
  if (!appPassword) {
    return true;
  }
  const cookies = parseCookies(req.headers.cookie);
  return isValidSession(cookies[authCookieName]);
}

function sendJson(res, statusCode, payload, headers = {}) {
  res.statusCode = statusCode;
  setSecurityHeaders(res);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));
  res.end(JSON.stringify(payload));
}

function sendLoginPage(res) {
  res.statusCode = 200;
  setSecurityHeaders(res);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(loginPage);
}

function sendText(res, statusCode, message) {
  res.statusCode = statusCode;
  setSecurityHeaders(res);
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end(message);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        reject(new Error("Request too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function ensureSecureDataDir() {
  fs.mkdirSync(secureDataDir, { recursive: true, mode: 0o700 });
}

function encryptJson(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", dataEncryptionKey, iv);
  const plaintext = JSON.stringify(value);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    data: encrypted.toString("base64"),
  });
}

function decryptJson(payload) {
  const parsed = JSON.parse(payload);
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    dataEncryptionKey,
    Buffer.from(parsed.iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(parsed.tag, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(parsed.data, "base64")),
    decipher.final(),
  ]);
  return JSON.parse(decrypted.toString("utf8"));
}

function readSecureState() {
  try {
    const fileContents = fs.readFileSync(secureStatePath, "utf8");
    return decryptJson(fileContents);
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

function writeSecureState(value) {
  ensureSecureDataDir();
  fs.writeFileSync(secureStatePath, encryptJson(value), { mode: 0o600 });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `${host}:${port}`}`);

  if (url.pathname === "/auth/status") {
    sendJson(res, 200, {
      enabled: Boolean(appPassword),
      authenticated: isAuthorized(req),
    });
    return;
  }

  if (url.pathname === "/auth/login" && req.method === "POST") {
    if (hasTooManyLoginAttempts(req)) {
      sendJson(res, 429, { ok: false, message: "Te veel loginpogingen. Probeer later opnieuw." });
      return;
    }
    readJsonBody(req)
      .then((body) => {
        if ((body.password || "") !== appPassword) {
          registerFailedLoginAttempt(req);
          sendJson(res, 401, { ok: false, message: "Onjuist wachtwoord." });
          return;
        }
        clearLoginAttempts(req);
        sendJson(
          res,
          200,
          { ok: true },
          {
            "Set-Cookie": `${authCookieName}=${createSessionValue()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionMaxAgeSeconds}`,
          }
        );
      })
      .catch(() => {
        sendJson(res, 400, { ok: false, message: "Ongeldige request." });
      });
    return;
  }

  if (url.pathname === "/auth/logout" && req.method === "POST") {
    sendJson(
      res,
      200,
      { ok: true },
      {
        "Set-Cookie": `${authCookieName}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`,
      }
    );
    return;
  }

  if (appPassword && !isAuthorized(req)) {
    sendLoginPage(res);
    return;
  }

  if (url.pathname === "/api/state" && req.method === "GET") {
    try {
      sendJson(res, 200, { ok: true, state: readSecureState() });
    } catch (error) {
      sendJson(res, 500, { ok: false, message: "Kon beveiligde data niet lezen." });
    }
    return;
  }

  if (url.pathname === "/api/state" && req.method === "POST") {
    readJsonBody(req)
      .then((body) => {
        if (!body || typeof body !== "object" || typeof body.state !== "object") {
          sendJson(res, 400, { ok: false, message: "Ongeldige state." });
          return;
        }
        writeSecureState(body.state);
        sendJson(res, 200, { ok: true });
      })
      .catch(() => {
        sendJson(res, 400, { ok: false, message: "Ongeldige request." });
      });
    return;
  }

  const filePath = resolvePath(req.url.split("?")[0]);

  fs.readFile(filePath, (error, data) => {
    if (error) {
      sendText(res, error.code === "ENOENT" ? 404 : 500, error.code === "ENOENT" ? "Niet gevonden." : "Interne serverfout.");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    setSecurityHeaders(res);
    res.setHeader("Content-Type", mimeTypes[extension] || "application/octet-stream");
    res.end(data);
  });
});

server.listen(port, host, () => {
  console.log(`Wood Loop prognose-app draait lokaal op http://${host}:${port}`);
  if (appPassword) {
    console.log("Wachtwoordbeveiliging is actief via APP_PASSWORD.");
  } else {
    console.log("Geen APP_PASSWORD ingesteld. De app is niet met een wachtwoord beveiligd.");
  }
});
