import express from "express";
import { EventEmitter } from "node:events";
import http from "node:http";

const appEvents = ["starting", "started", "stopping", "stopped"];

type Middleware = {};

class NativeApp {
  middlewares: Array<(req: any, res: any, next: () => void) => void>;
  constructor() {
    this.middlewares = [];
  }

  use(fn: (req: any, res: any, next: () => void) => void) {
    this.middlewares.push(fn);
  }

  listen(port: number) {
    return http
      .createServer((req: any, res: any) => {
        let index = 0;
        const next = () => {
          if (index < this.middlewares.length) {
            const middleware = this.middlewares[index++];
            middleware(req, res, next);
          }
        };
        next();
      })
      .listen(port);
  }
}

class ServerApp {
  name = "";
  private app;
  private event;

  constructor() {
    this.app = express();

    this.event = new EventEmitter();
    this.event.on("foo", () => console.log("a"));
    this.event.prependListener("foo", () => console.log("b"));
    this.event.emit("foo");
  }

  getApp() {
    return this.app;
  }
}

export default ServerApp;
