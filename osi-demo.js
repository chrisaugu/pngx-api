// osi-demo.js
// Run with: node osi-demo.js
const { Buffer } = require("buffer");

// ---------------------------------------------------------------------------
// Helper: a tiny "wire" that carries raw bytes (Layer 1 medium)
// ---------------------------------------------------------------------------
class Wire {
  bits;

  constructor() {
    this.bits = Buffer.alloc(0); // raw bytes on the medium
  }
  transmit(buffer) {
    this.bits = Buffer.from(buffer);
    console.log(
      `[L1 Physical] ${this.bits.length} bytes on the wire: ${this.bits.toString("hex")}`,
    );
  }
  receive() {
    return this.bits;
  }
}

// ---------------------------------------------------------------------------
// SENDER SIDE — Encapsulation (L7 -> L1)
// ---------------------------------------------------------------------------

// Layer 7: Application
function l7_send(message) {
  console.log(`\n=== SENDER: Encapsulation (L7 -> L1) ===`);
  console.log(`[L7 Application] Payload: "${message}"`);
  return Buffer.from(message, "utf8");
}

// Layer 6: Presentation — "encrypt" with a trivial XOR + base64 for demo
function l6_send(data) {
  const key = 0x5a;
  const encrypted = Buffer.from(data.map((b) => b ^ key));
  console.log(`[L6 Presentation] Encrypted: ${encrypted.toString("hex")}`);
  return encrypted;
}

// Layer 5: Session — prepend a session id
function l5_send(data) {
  const sessionId = Buffer.from([0x00, 0x01]); // 2-byte session id
  const out = Buffer.concat([sessionId, data]);
  console.log(`[L5 Session] Added session id 0x0001 -> ${out.toString("hex")}`);
  return out;
}

// Layer 4: Transport — prepend source/dest ports + length (TCP-like)
function l4_send(data) {
  const srcPort = Buffer.from([0x1f, 0x90]); // 8080
  const dstPort = Buffer.from([0x00, 0x50]); // 80
  const length = Buffer.from([0x00, data.length]);
  const out = Buffer.concat([srcPort, dstPort, length, data]);
  console.log(
    `[L4 Transport] Added ports 8080->80, len=${data.length} -> ${out.toString("hex")}`,
  );
  return out;
}

// Layer 3: Network — prepend src/dst IP (IPv4-like)
function l3_send(data) {
  const srcIp = Buffer.from([192, 168, 1, 10]);
  const dstIp = Buffer.from([192, 168, 1, 20]);
  const out = Buffer.concat([srcIp, dstIp, data]);
  console.log(
    `[L3 Network] Added IPs 192.168.1.10 -> 192.168.1.20 -> ${out.toString("hex")}`,
  );
  return out;
}

// Layer 2: Data Link — prepend dst/src MAC, append FCS (checksum)
function l2_send(data) {
  const dstMac = Buffer.from([0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff]);
  const srcMac = Buffer.from([0x11, 0x22, 0x33, 0x44, 0x55, 0x66]);
  const frame = Buffer.concat([dstMac, srcMac, data]);
  // simple checksum for FCS
  const fcs = Buffer.from([frame.reduce((s, b) => (s + b) & 0xff, 0)]);
  const out = Buffer.concat([frame, fcs]);
  console.log(`[L2 DataLink] Added MACs + FCS -> ${out.toString("hex")}`);
  return out;
}

// Layer 1: Physical — just raw bits on the wire
function l1_send(data, wire) {
  wire.transmit(data);
}

// ---------------------------------------------------------------------------
// RECEIVER SIDE — Decapsulation (L1 -> L7)
// ---------------------------------------------------------------------------

function receive(wire) {
  console.log(`\n=== RECEIVER: Decapsulation (L1 -> L7) ===`);

  // --- Layer 1: Physical ---
  let raw = wire.receive();
  console.log(`[L1 Physical] Received ${raw.length} raw bytes`);

  // --- Layer 2: Data Link ---
  raw = l2_receive(raw);

  // --- Layer 3: Network ---
  raw = l3_receive(raw);

  // --- Layer 4: Transport ---
  raw = l4_receive(raw);

  // --- Layer 5: Session ---
  raw = l5_receive(raw);

  // --- Layer 6: Presentation ---
  raw = l6_receive(raw);

  // --- Layer 7: Application ---
  l7_receive(raw);
}

function l2_receive(frame) {
  const dstMac = frame.subarray(0, 6).toString("hex");
  const srcMac = frame.subarray(6, 12).toString("hex");
  const payload = frame.subarray(12, frame.length - 1);
  const fcs = frame[frame.length - 1];
  const expected =
    payload.reduce((s, b) => (s + b) & 0xff, 0) +
    frame.subarray(0, 12).reduce((s, b) => (s + b) & 0xff, 0);
  const ok = (expected & 0xff) === fcs;
  console.log(`[L2 DataLink] dst=${dstMac} src=${srcMac} FCS=${fcs} ok=${ok}`);
  if (!ok) throw new Error("Frame corrupted");
  return payload;
}

function l3_receive(packet) {
  const srcIp = [...packet.subarray(0, 4)].join(".");
  const dstIp = [...packet.subarray(4, 8)].join(".");
  const payload = packet.subarray(8);
  console.log(
    `[L3 Network] src=${srcIp} dst=${dstIp} -> passing ${payload.length} bytes up`,
  );
  return payload;
}

function l4_receive(segment) {
  const srcPort = segment.readUInt16BE(0);
  const dstPort = segment.readUInt16BE(2);
  const length = segment.readUInt16BE(4);
  const payload = segment.subarray(6, 6 + length);
  console.log(
    `[L4 Transport] srcPort=${srcPort} dstPort=${dstPort} len=${length}`,
  );
  return payload;
}

function l5_receive(data) {
  const sessionId = data.readUInt16BE(0);
  const payload = data.subarray(2);
  console.log(
    `[L5 Session] sessionId=0x${sessionId.toString(16).padStart(4, "0")}`,
  );
  return payload;
}

function l6_receive(data) {
  const key = 0x5a;
  const decrypted = Buffer.from(data.map((b) => b ^ key));
  console.log(`[L6 Presentation] Decrypted: ${decrypted.toString("hex")}`);
  return decrypted;
}

function l7_receive(data) {
  console.log(`[L7 Application] Final message: "${data.toString("utf8")}"`);
}

// ---------------------------------------------------------------------------
// Run the demo
// ---------------------------------------------------------------------------
const wire = new Wire();

let data = l7_send("Hello, OSI!");
data = l6_send(data);
data = l5_send(data);
data = l4_send(data);
data = l3_send(data);
data = l2_send(data);
l1_send(data, wire);

receive(wire);
