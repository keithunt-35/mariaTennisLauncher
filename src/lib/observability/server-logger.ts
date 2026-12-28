import "server-only";

import { createLogger, parseLogLevel } from "./logger-core";
import { getRequestContext } from "./request-context";

export const logger = createLogger({
  minimumLevel: parseLogLevel(process.env.LOG_LEVEL),
  context: getRequestContext,
  sink: (record) => {
    const output = `${JSON.stringify(record)}\n`;
    const stream =
      record.level === "error" || record.level === "warn"
        ? process.stderr
        : process.stdout;

    stream.write(output);
  },
});
