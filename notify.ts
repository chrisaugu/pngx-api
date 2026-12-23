import EventEmitter from "node:events";

abstract class BaseNotificationChannel extends EventEmitter {
  abstract setState(args: string): void;
  abstract connect(): Promise<void>;
  abstract disconnect(): Promise<void>;
  abstract publish(notification: JobNotification): Promise<void>;

  // subscribe(handler: NotificationHandler): () => void {
  // 	this.handlers.add(handler);
  // 	return () => {
  // 		this.handlers.delete(handler);
  // 	};
  // }
}

class JobNotification {}

class InMemoryNotificationChannel extends BaseNotificationChannel {
  setState(args: string): void {
    throw new Error("Method not implemented.");
  }
  connect(): Promise<void> {
    throw new Error("Method not implemented.");
  }
  disconnect(): Promise<void> {
    throw new Error("Method not implemented.");
  }
  publish(notification: JobNotification): Promise<void> {
    throw new Error("Method not implemented.");
  }
}

function notifyVia(channel: BaseNotificationChannel) {
  console.log(channel);
}

const channel = new InMemoryNotificationChannel();
notifyVia(channel);

class RedisNotificationChannel extends BaseNotificationChannel {
  setState(args: string): void {
    throw new Error("Method not implemented.");
  }
  async connect(): Promise<void> {
    // Connect to Redis
    this.setState("connected");
  }

  async disconnect(): Promise<void> {
    // Disconnect from Redis
    this.setState("disconnected");
  }

  async publish(notification: JobNotification): Promise<void> {
    // Publish to Redis channel
  }
}
