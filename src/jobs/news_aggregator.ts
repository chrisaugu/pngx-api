import {
  Worker,
  isMainThread,
  workerData,
  parentPort,
} from "node:worker_threads";
// import { news_fetcher } from "../tasks.js";
import { winstonLogger as logger } from "../libs/logger.js";
import type { WorkerInput, WorkerOutput } from "../types/nuku.js";

// if (!parentPort) {
//   throw new Error('This file must be run as a worker thread.');
// }

// const input = workerData as WorkerInput;
// const startTs = performance.now();

// // Simulate CPU-bound work
// let total = 0;
// for (let i = 0; i < input.iterations; i++) {
//   total += Math.sqrt(i);
// }

// const output: WorkerOutput = {
//   result: total,
//   durationMs: performance.now() - startTs,
// };

// parentPort.postMessage(output);

// registering all tasks
// worker.register("tasks.news_fetcher", tasks.news_fetcher);

// starts all workers
// worker.start();

// function createWorker() {
//     return new Promise(function (resolve, reject) {
//         const worker = new Worker("./thread_workers.js", {
//             workerData: { thread_count: THREAD_COUNT },
//         });
//         worker.on("message", (data) => {
//             resolve(data);
//         });
//         worker.on("error", (msg) => {
//             reject(`An error ocurred: ${msg}`);
//         });
//     });
// }
// if (isMainThread) {
//   const data = 'some data';
//   const worker = new Worker(import.meta.filename, { workerData: data });
//   worker.on('message', msg => console.log('Reply from Thread:', msg));
// }
// else {
//   // do CPU intensive tasks
//   const source = workerData; // data sent from main thread
//   parentPort.postMessage(btoa(source.toUpperCase()));
// }

async function start() {
  logger.debug("[Worker Thread]: Fetching news");

  // let result = await news_fetcher();

  const page = 0;
  // Listen for data coming from the parent thread
  // parentPort.on('message', (data) => {
  //   const sum = data.numberA + data.numberB;

  //   // Return computed value back to the parent
  //   parentPort.postMessage(`Result: ${sum}`);
  // });

  // self.addEventListener('message', (event) => {
  //     const receivedData = event.data;
  //     page = receivedData.page;
  //     logger.debug("[Worker Thread]: data received" + receivedData);
  // });

  const headers = new Headers();
  headers.set("User-Agent", "");

  const NEWS_URLS = [
    "https://www.pngx.com.pg/wp-json/wp/v2/posts",
    "https://www.postcourier.com.pg/wp-json/wp/v2/posts",
    "https://www.thenational.com.pg/wp-json/wp/v2/posts",
  ];
  const news_posts: any[] = [];

  console.log(NEWS_URLS);

  const requests = await Promise.allSettled(
    NEWS_URLS.map(async (url) => {
      if (page) {
        url += "?page=" + page;
      }
      const response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": "NukuAPI-UserAgent/1.0",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
      // return response.text();
    }),
  );

  // filter only fulfilled requests
  requests
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value)
    .forEach((json) => news_posts.push(...json));

  // if (!requests)

  news_posts.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const updated = news_posts.map((news) => {
    const source = news.guid.rendered.split("?")[0];

    return {
      id: news.id,
      date: news.date,
      source: source,
      link: news.link,
      title: news.title.rendered,
      content: news.content.rendered,
      excerpt: news.excerpt.rendered,
      image: news?.jetpack_featured_media_url || "", // ?? `${source}wp-json/wp/v2/media/${news.id}`,
    };
  });

  if (parentPort) {
    console.log(updated);
    parentPort.postMessage(updated);
    parentPort.postMessage("done");
  }
}

start().catch(logger.error);
