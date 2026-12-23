const { Buffer } = require("buffer");
const crypto = require("crypto");
const zlib = require("zlib");
const { EventEmitter } = require("node:events");

// ---------------------------------------------------------------------------
// Shared crypto config (L6 Presentation)
// ---------------------------------------------------------------------------
const ALGO = "aes-256-gcm";
const KEY = crypto.randomBytes(32);

function encrypt(buf) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const ct = Buffer.concat([cipher.update(buf), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Frame: [4-byte iv len][iv][16-byte tag][ciphertext]
  return Buffer.concat([Buffer.from([iv.length]), iv, tag, ct]);
}

function decrypt(buf) {
  const ivLen = buf[0];
  const iv = buf.subarray(1, 1 + ivLen);
  const tag = buf.subarray(1 + ivLen, 1 + ivLen + 16);
  const ct = buf.subarray(1 + ivLen + 16);
  const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]);
}

// ---------------------------------------------------------------------------
// L7 Application: the message we want to deliver
// ---------------------------------------------------------------------------
function l7_payload() {
  const msg = "Hello, OSI!";
  console.log(`[L7 Application] Payload: "${msg}"`);
  return Buffer.from(msg, "utf8");
}

// ---------------------------------------------------------------------------
// L6 Presentation: compress (zlib) then encrypt (crypto)
// ---------------------------------------------------------------------------
function l6_encode(data) {
  const compressed = zlib.deflateSync(data);
  console.log(
    `[L6 Presentation] deflate: ${data.length} -> ${compressed.length} bytes`,
  );
  const encrypted = encrypt(compressed);
  console.log(`[L6 Presentation] aes-256-gcm: ${encrypted.length} bytes`);
  return encrypted;
}

function l6_decode(data) {
  const decrypted = decrypt(data);
  console.log(`[L6 Presentation] decrypted: ${decrypted.length} bytes`);
  const inflated = zlib.inflateSync(decrypted);
  console.log(`[L6 Presentation] inflated: ${inflated.length} bytes`);
  return inflated;
}

module.exports = {
  encrypt,
  decrypt,
  l6_decode,
  l6_encode,
  l7_payload,
};
