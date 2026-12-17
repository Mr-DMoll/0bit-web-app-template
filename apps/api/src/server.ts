import env from "./config/env.config.js";
import { createApp } from "./app.js";

process.on("unhandledRejection", (reason) => {
  console.error("[fatal] unhandled rejection", reason);
  process.exit(1);
});

// Schema changes are applied by `prisma migrate deploy` before start
// (the pipeline, before deploy), never by the API at runtime.
createApp().listen(env.PORT, () => {
  console.log(`API listening on :${env.PORT} (${env.NODE_ENV})`);
});
