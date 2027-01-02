import { load } from "express-grpc";

const root = await load("./hello.proto");
const Greeter = root.lookupService("hello.HelloService");
const client = new Greeter("localhost:50051");

// 1. Unary
client.SayHello({ name: "World" }, (err, res) => {
  console.log("SayHello:", err || res);
});

// 2. Server streaming
const s1 = client.LotsOfReplies({ name: "World" });
s1.on("data", (msg) => console.log("LotsOfReplies:", msg));
s1.on("end", () => console.log("LotsOfReplies: done"));

// 3. Client streaming
const s2 = client.LotsOfGreetings((err, res) => {
  console.log("LotsOfGreetings:", err || res);
});
s2.write({ name: "Alice" });
s2.write({ name: "Bob" });
s2.end();

// 4. Bidirectional
const s3 = client.BidiHello();
s3.on("data", (msg) => console.log("BidiHello:", msg));
s3.write({ name: "alice" });
s3.write({ name: "bob" });
s3.end();
