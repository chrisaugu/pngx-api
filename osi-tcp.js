// osi-tcp.js
// Run with: node osi-tcp.js
"use strict";

const { Buffer } = require("buffer");
const net = require("net");

// ---------------------------------------------------------------------------
// L4/L5 Transport + Session: real TCP socket via `net`
// ---------------------------------------------------------------------------
function l4_send(host, port, payload) {
  return new Promise((resolve, reject) => {
    const socket = new net.Socket(); // L5 session = socket lifecycle
    socket.connect(port, host, () => {
      // L4 handshake (kernel does SYN/SYN-ACK/ACK)
      console.log(`[L4 Transport] connected to ${host}:${port}`);
      console.log(`[L5 Session]   session established (socket)`);
      socket.write(payload);
    });
    socket.on("data", (chunk) => {
      console.log(`[L4 Transport] received ${chunk.length} bytes`);
      socket.end();
      resolve(chunk);
    });
    socket.on("error", reject);
  });
}

// ---------------------------------------------------------------------------
// Receiver: L4 -> L5 -> L6 -> L7
// ---------------------------------------------------------------------------
const server = net.createServer((socket) => {
  console.log(`\n=== RECEIVER: Decapsulation (L4 -> L7) ===`);
  console.log(
    `[L4 Transport] accepted connection from ${socket.remoteAddress}:${socket.remotePort}`,
  );
  console.log(`[L5 Session]   socket event: 'connection'`);

  const chunks = [];
  socket.on("data", (chunk) => {
    console.log(`[L4 Transport] data event: ${chunk.length} bytes`);
    chunks.push(chunk);
  });

  socket.on("end", () => {
    const raw = Buffer.concat(chunks);
    try {
      const inflated = l6_decode(raw); // L6
      console.log(
        `[L7 Application] Final message: "${inflated.toString("utf8")}"`,
      ); // L7
    } catch (e) {
      console.error(`[L6 Presentation] decode failed: ${e.message}`);
    }
    socket.end();
  });
});

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
server.listen(0, "127.0.0.1", async () => {
  const port = server.address().port;
  console.log(`\n=== SENDER: Encapsulation (L7 -> L4) ===`);

  const l7 = l7_payload(); // L7
  const l6 = l6_encode(l7); // L6

  const reply = await l4_send("127.0.0.1", port, l6); // L4/L5
  console.log(`[L7 Application] echo back: "${reply.toString("utf8")}"`);
  server.close();
});
