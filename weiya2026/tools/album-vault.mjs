#!/usr/bin/env node
// 相簿清單加密工具（Node 18+，不需安裝任何套件）
//
// 用法：
//   ALBUM_PASSWORD=密碼 node tools/album-vault.mjs build  inventory.json site-config.js
//   ALBUM_PASSWORD=密碼 node tools/album-vault.mjs dump   site-config.js  > inventory.json
//
// inventory.json 是未加密的媒體清單（Google Drive 檔案 ID），不要放進公開的 Repo。
// 密碼只從環境變數讀取，不寫進任何檔案。

import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';

const ITER = 210000;
const [, , cmd, a, b] = process.argv;
const password = (process.env.ALBUM_PASSWORD || '').trim().toLowerCase();

function die(msg) { console.error(msg); process.exit(1); }
function readConfig(file) {
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), box, { timeout: 2000 });
  if (!box.window.ALBUM_CONFIG) die('找不到 ALBUM_CONFIG：' + file);
  return box.window.ALBUM_CONFIG;
}
function keyFrom(saltB64) {
  return crypto.pbkdf2Sync(password, Buffer.from(saltB64, 'base64'), ITER, 32, 'sha256');
}
function decrypt(vault) {
  const raw = Buffer.from(vault.data, 'base64');
  const d = crypto.createDecipheriv('aes-256-gcm', keyFrom(vault.salt), Buffer.from(vault.iv, 'base64'));
  d.setAuthTag(raw.subarray(raw.length - 16));
  return JSON.parse(Buffer.concat([d.update(raw.subarray(0, raw.length - 16)), d.final()]).toString('utf8'));
}

if (!password) die('請用環境變數 ALBUM_PASSWORD 提供相簿密碼。');

if (cmd === 'dump') {
  const cfg = readConfig(a);
  let payload;
  try { payload = decrypt(cfg.vault); } catch (_) { die('解不開：密碼不對，或 site-config.js 被改過。'); }
  const { vault, ...pub } = cfg;
  process.stdout.write(JSON.stringify({ site: pub, ...payload }, null, 1) + '\n');
} else if (cmd === 'build') {
  const inv = JSON.parse(fs.readFileSync(a, 'utf8'));
  const { site, ...payload } = inv;
  if (!site || !payload.driveFolder || !Array.isArray(payload.folderSlots) || !Array.isArray(payload.items)) die('inventory.json 需要 site、driveFolder、folderSlots、items。');
  if (payload.folderSlots.length !== 8) die('folderSlots 要保留 8 個槽位（不用的設 enabled:false）。');
  const bad = payload.items.find(it => !Array.isArray(it) || !payload.folderSlots[it[0]] || !/^[\w-]{20,}$/.test(it[1]));
  if (bad) die('items 有格式不對的項目：' + JSON.stringify(bad));
  // 密碼不變時沿用原本的 salt，同仁瀏覽器裡「記住 90 天」才不會因為更新清單而失效。
  let salt = crypto.randomBytes(16).toString('base64');
  if (fs.existsSync(b)) { try { const old = readConfig(b); decrypt(old.vault); salt = old.vault.salt; } catch (_) { /* 密碼換了就用新的 salt */ } }
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', keyFrom(salt), iv);
  const data = Buffer.concat([c.update(JSON.stringify(payload), 'utf8'), c.final(), c.getAuthTag()]).toString('base64');
  const cfg = { ...site, vault: { v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt, iv: iv.toString('base64'), data } };
  const head = '// 由 tools/album-vault.mjs 產生，請勿手改。媒體清單已用相簿密碼加密（AES-256-GCM）。\n';
  fs.writeFileSync(b, head + 'window.ALBUM_CONFIG = ' + JSON.stringify(cfg, null, 1) + ';\n');
  const on = payload.folderSlots.filter(s => s.enabled);
  console.log('已寫入 ' + b + '：' + on.map(s => `${s.label} ${payload.items.filter(it => payload.folderSlots[it[0]].id === s.id).length}`).join('、'));
} else {
  die('用法：album-vault.mjs build <inventory.json> <site-config.js> ｜ dump <site-config.js>');
}
