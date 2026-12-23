const dgram = require("dgram");
const { l6_decode, l7_payload, l6_encode } = require("./osi-main");

const server = dgram.createSocket("udp4");
server.on("message", (msg, rinfo) => {
  console.log(
    `[L4 UDP] datagram from ${rinfo.address}:${rinfo.port}, ${msg.length} bytes`,
  );
  const inflated = l6_decode(msg); // L6
  console.log(`[L7 Application] "${inflated.toString("utf8")}"`); // L7
});

server.bind(0, "127.0.0.1", () => {
  const port = server.address().port;
  const client = dgram.createSocket("udp4");

  // const data = l6_encode(l7_payload());                  // L7 -> L6

  const l7 = l7_payload(); // L7
  const l6 = l6_encode(l7); // L6

  client.send(l6, port, "127.0.0.1", () => {
    // L4
    client.close();
  });
});
