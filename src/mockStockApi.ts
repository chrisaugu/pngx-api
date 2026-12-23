import { initDatabase } from "./database.js";
import { Stock, Ticker } from "./models/index.js";
import { SYMBOLS } from "./constants.js";
import { ICandle } from "./types/nuku.js";

initDatabase()
  .on("connected", function () {
    console.log(
      "[Main_Thread]: Connected: Successfully connect to mongo server",
    );
  })
  .on("error", function () {
    console.log(
      "[Main_Thread]: Error: Could not connect to MongoDB. Did you forget to run 'mongod'?",
    );
  });

function getRandomPrice(): Number {
  return Number((Math.random() * 1000 + 100).toFixed(2));
}

function getRandomNumber(): Number {
  return Number((Math.random() * 1000 + 100).toFixed(0));
}

function getStockData() {
  return SYMBOLS.map((ticker) => ({
    ticker,
    price: getRandomPrice(),
    timestamp: new Date().toISOString(),
  }));
}

async function getTickers() {
  // try {
  //   const result = await Ticker.find({});
  //   return result;
  // } catch (error) {
  //   console.error(error);
  // }

  return SYMBOLS.map((ticker) => {
    const close = getRandomPrice();
    const open = getRandomPrice();
    const change = Number(open) - Number(close);

    return {
      date: new Date().toISOString(),
      symbol: ticker,
      high: getRandomPrice(),
      low: getRandomPrice(),
      open: open,
      close: close,
      change: change,
      volume: getRandomNumber(),
    };
  });
}

async function generateCandlestickData(code: string) {
  let candleStickData = [];

  for (let i = 0; i < 365; i++) {
    candleStickData.push({
      date: new Date().toDateString(),
      open: getRandomPrice(),
      high: getRandomPrice(),
      low: getRandomPrice(),
      close: getRandomPrice(),
    });
  }

  return candleStickData;
}

async function getQuotes() {
  // try {
  //   const result = await Stock.find({});
  //   return result;
  // } catch (error) {
  //   console.error(error);
  // }

  return SYMBOLS.map((quote) => {
    const close = getRandomPrice();
    const open = getRandomPrice();
    const change = Number(open) - Number(close);

    return {
      date: new Date().toISOString(),
      code: quote,
      bid: getRandomPrice(),
      offer: getRandomPrice(),
      last: getRandomPrice(),
      close,
      high: getRandomPrice(),
      low: getRandomPrice(),
      open,
      chg_today: change,
      vol_today: getRandomNumber(),
      num_trades: getRandomNumber(),
    };
  });
}

let randomFactor = 25 + Math.random() * 25;
const samplePoint = (i: number) =>
  i *
    (0.5 +
      Math.sin(i / 1) * 0.2 +
      Math.sin(i / 2) * 0.4 +
      Math.sin(i / randomFactor) * 0.8 +
      Math.sin(i / 50) * 0.5) +
  200 +
  i * 2;

function generateData(
  numberOfCandles = 500,
  updatesPerCandle = 5,
  startAt = 100,
) {
  const createCandle = (val: number, time: number): ICandle => ({
    time,
    open: val,
    high: val,
    low: val,
    close: val,
  });

  const updateCandle = (candle: ICandle, val: number) => ({
    time: candle.time,
    close: val,
    open: candle.open,
    low: Math.min(candle.low, val),
    high: Math.max(candle.high, val),
  });

  randomFactor = 25 + Math.random() * 25;
  const date = new Date(Date.UTC(2018, 0, 1, 12, 0, 0, 0));
  const numberOfPoints = numberOfCandles * updatesPerCandle;
  const initialData = [];
  const realtimeUpdates = [];
  let lastCandle: ICandle = {
    time: 0,
    open: 0,
    low: 0,
    high: 0,
    close: 0,
  };
  let previousValue = samplePoint(-1);
  for (let i = 0; i < numberOfPoints; ++i) {
    if (i % updatesPerCandle === 0) {
      date.setUTCDate(date.getUTCDate() + 1);
    }
    const time = date.getTime() / 1000;
    let value = samplePoint(i);
    const diff = (value - previousValue) * Math.random();
    value = previousValue + diff;
    previousValue = value;
    if (i % updatesPerCandle === 0) {
      const candle = createCandle(value, time);
      lastCandle = candle;
      if (i >= startAt) {
        realtimeUpdates.push(candle);
      }
    } else {
      const newCandle = updateCandle(lastCandle, value);
      lastCandle = newCandle;
      if (i >= startAt) {
        realtimeUpdates.push(newCandle);
      } else if ((i + 1) % updatesPerCandle === 0) {
        initialData.push(newCandle);
      }
    }
  }

  return {
    initialData,
    realtimeUpdates,
  };
}
const data = generateData(2500, 20, 1000);

class Range implements Iterable<number> {
  constructor(
    private start: number,
    private end: number,
  ) {}

  *[Symbol.iterator](): Iterator<number> {
    for (let i = this.start; i <= this.end; i++) {
      yield i;
    }
  }
}

// for (const n of new Range(1, 3)) {
//   console.log(n); // 1, 2, 3
// }

function createNumberIterator(items: number[]): Iterator<number> {
  let index = 0;
  return {
    next(): IteratorResult<number> {
      if (index < items.length) {
        return { value: items[index++], done: false };
      }
      return { value: undefined, done: true };
    },
  };
}
createNumberIterator([1, 2, 3, 4, 5, 6]);

// simulate real-time data
function* getNextRealtimeUpdate(
  realtimeData: any[],
): Generator<number, string, unknown> {
  for (const dataPoint of realtimeData) {
    yield dataPoint;
  }
  return null;
}
const streamingDataProvider = getNextRealtimeUpdate(data.realtimeUpdates);

// const intervalID = setInterval(() => {
//     const update = streamingDataProvider.next();
//     if (update.done) {
//         clearInterval(intervalID);
//         return;
//     }
//     series.update(update.value);
// }, 100);

export { getStockData, getQuotes, getTickers };
