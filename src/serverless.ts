import serverless from "serverless-http";
import app from "./app.js";

console.log("Starting NUKU API serverless...");
export const handler = serverless(app);

// const handler = serverless(app, { provider: "azure" });
// module.exports.handler = async (context, req) => {
//   context.res = await handler(context, req);
// };
