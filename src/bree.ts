import Bree from "bree";
import Cabin from "cabin";
import GracefulModule from "@ladjs/graceful";
import { Signale } from "signale";
import { winstonLogger as logger } from "./libs/logger.js";
import { QUOTE_FETCH_WORKER_SCHEDULE_TIME } from "./constants.js";

// initialize cabin
const cabin = new Cabin({
  axe: {
    logger: new Signale(),
  },
});

const bree = new Bree({
  logger: cabin,
  jobs: [
    // {
    //     name: 'email',
    //     interval: '10s',
    //     // interval: 'on the last day of the month'
    //     // interval: 'every 2 days'
    //     // interval: 'at 10:15 am also at 5:15pm except on Tuesday',
    //     // cron: '15 10 ? * *'
    // },
    {
      name: "stock-consumer",
      interval: "at 8:30 am every day",
      // interval: '10s',
      // cron: QUOTE_FETCH_WORKER_SCHEDULE_TIME.toString(),
      // path: 'jobs/stock-consumer.js',
      // worker: {
      //   "workerData": {
      //     "foo": "bar"
      //   }
      // }
    },
    // {
    //   name: "news_aggregator",
    //   interval: '20s',
    //   timeout: '5s',
    // }
  ],
  errorHandler: (error, workerMetadata) => {
    // workerMetadata will be populated with extended worker information only if
    // Bree instance is initialized with parameter `workerMetadata: true`
    if (workerMetadata.threadId) {
      logger.info(
        `There was an error while running a worker ${workerMetadata.name} with thread ID: ${workerMetadata.threadId}`,
      );
    } else {
      logger.info(
        `There was an error while running a worker ${workerMetadata.name}`,
      );
    }

    logger.error(error);
    // errorService.captureException(error);
  },
});

// handle graceful reloads, pm2 support, and events like SIGHUP, SIGINT, etc.
const Graceful = (GracefulModule as any).default ?? GracefulModule;
const graceful = new Graceful({ brees: [bree] });
graceful.listen();

// start all jobs (this is the equivalent of reloading a crontab):
bree.start();
