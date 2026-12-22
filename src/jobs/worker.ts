import mongoose from "mongoose";
import celery from "celery-node";
import _ from "lodash";
import * as tasks from "../tasks.js";
import { initDatabase } from "../database.js";
import Env from "../config/env.js";
import { SYMBOLS } from "../constants.js";
import { fetchDataFromDB, fetchDataFromPNGX, run } from "../etl.js";
import { Worker as ThreadWorker } from "node:worker_threads";
import { THREAD_COUNT } from "../constants.js";

const worker = celery.createWorker(Env.redis.broker, Env.redis.backend);

initDatabase()
  .on("connected", async function () {
    console.log(
      "[Main_Thread]: Connected: Successfully connect to mongo server",
    );

    console.log(
      "Stocks info will be updated every morning at 30 minutes past 8 o'clock",
    );
    // cron.schedule("30 8 * * *", async () => {
    SYMBOLS.forEach(async (quote) => {
      const dbData = await fetchDataFromDB(quote);
      const sourceData = await fetchDataFromPNGX(quote);

      if (!_.isArray(dbData) && !_.isArray(sourceData)) {
        throw new Error("dbData and sourceData must be both arrays");
      }

      run(dbData, sourceData);
    });
    // });
  })
  .on("error", function () {
    console.log(
      "[Main_Thread]: Error: Could not connect to MongoDB. Did you forget to run 'mongod'?",
    );
  });

// registering all tasks
worker.register("tasks.data_fetcher", tasks.data_fetcher);
worker.register("tasks.stock_fetcher", tasks.stock_fetcher);

// starts all workers
worker.start();

// tasks = registerTasks([])
// tasks.call('fetch_data_from_pngx', []).then(data => {

// });

function createWorker() {
  return new Promise(function (resolve, reject) {
    const worker = new ThreadWorker("./thread_workers.js", {
      workerData: { thread_count: THREAD_COUNT },
    });
    worker.on("message", (data) => {
      resolve(data);
    });
    worker.on("error", (msg) => {
      reject(`An error ocurred: ${msg}`);
    });
  });
}
