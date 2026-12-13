const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3000);
const FLAG_FILE = process.env.FLAG_FILE || path.join(__dirname, 'flag.json');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

function readFlag(file = FLAG_FILE) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')).paymentReminder === true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

function writeFlag(enabled, file = FLAG_FILE) {
  const directory = path.dirname(file);
  fs.mkdirSync(directory, { recursive: true });
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify({ paymentReminder: enabled }, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(temporary, file);
}

function getSummary(file = FLAG_FILE) {
  return { status: 'active', paymentReminder: readFlag(file) };
}

function isAuthorized(header, token) {
  return Boolean(token) && header === `Bearer ${token}`;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2048) reject(new Error('Request too large'));
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

const html = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Credit Tracker</title>
<style>body{font:16px system-ui,sans-serif;max-width:42rem;margin:3rem auto;padding:0 1rem;color:#111}button,input{font:inherit;padding:.5rem;margin:.25rem 0}section{border:1px solid #888;padding:1rem;margin:1rem 0}#tip[hidden]{display:none}</style>
<h1>Credit Tracker</h1><p>Account status: active</p>
<section id="tip" hidden><h2>Payment reminder</h2><p>Check your next repayment date and confirm your latest payment.</p></section>
<p id="state" aria-live="polite">Loading feature status...</p>
<section><h2>Admin: feature flag</h2><label>Admin token <input id="token" type="password" autocomplete="current-password"></label><br><button id="on">Turn on</button> <button id="off">Turn off</button><p id="result" aria-live="polite"></p></section>
<script>
async function refresh(){const r=await fetch('/api/summary',{cache:'no-store'});const d=await r.json();document.querySelector('#tip').hidden=!d.paymentReminder;document.querySelector('#state').textContent='Payment reminder is '+(d.paymentReminder?'ON':'OFF');}
async function setFlag(enabled){const r=await fetch('/admin/flag',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+document.querySelector('#token').value},body:JSON.stringify({enabled})});const d=await r.json();document.querySelector('#result').textContent=r.ok?'Flag updated.':'Could not update flag: '+(d.error||r.status);if(r.ok)await refresh();}
document.querySelector('#on').onclick=()=>setFlag(true);document.querySelector('#off').onclick=()=>setFlag(false);refresh();
</script></html>`;

function createServer(options = {}) {
  const file = options.flagFile || FLAG_FILE;
  const token = options.adminToken ?? ADMIN_TOKEN;
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(html);
    }
    if (req.method === 'GET' && url.pathname === '/api/summary') return sendJson(res, 200, getSummary(file));
    if (req.method === 'POST' && url.pathname === '/admin/flag') {
      if (!isAuthorized(req.headers.authorization, token)) return sendJson(res, 401, { error: 'Unauthorized' });
      try {
        const body = JSON.parse(await readBody(req));
        if (typeof body.enabled !== 'boolean') return sendJson(res, 400, { error: 'enabled must be true or false' });
        writeFlag(body.enabled, file);
        return sendJson(res, 200, { paymentReminder: body.enabled });
      } catch (error) {
        if (error instanceof SyntaxError) return sendJson(res, 400, { error: 'Invalid JSON' });
        return sendJson(res, 500, { error: 'Unable to update flag' });
      }
    }
    return sendJson(res, 404, { error: 'Not found' });
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, () => console.log(`Feature flag demo listening on port ${PORT}`));
}

module.exports = { createServer, readFlag, writeFlag, getSummary, isAuthorized };


