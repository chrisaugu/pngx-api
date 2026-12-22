import { SYMBOLS, TOPICS, CHANNELS } from "../constants.js";
import { createRedisIoClient } from "../libs/redis.js";

const subscriber = createRedisIoClient();

subscriber.on("error", async (err: Error) => {
  console.error("Redis error:", err);
  await subscriber.quit();
  process.exit();
});
process.on("SIGINT", async () => {
  await subscriber.quit();
  process.exit();
});

if (TOPICS) {
  const sub = createRedisIoClient();
  for (const topic of TOPICS) {
    sub.subscribe(topic);
  }

  sub.on("message", writer);

  //   req.on("close", () => {
  //     TOPICS.forEach((topic) => sub.unsubscribe(topic));
  //     res.end();
  //   });
}

// one channel
// if (channel) {
//   const sub = createRedisIoClient();
//   sub.subscribe(channel);

//   sub.on("message", (_, message) => {
//     console.log(message)
//   });

// //   req.on("close", () => {
// //     sub.unsubscribe(channel);
// //     res.end();
// //   });
// }

/**
 * writes message for each topics to stdout
 * @param {*} topic
 * @param {*} message
 */
function writer(topic: string, message: string) {
  // res.write(`event: ${topic}\n`);
  // res.write(`data: ${message}\n\n`);
  console.log(topic, message);
}
