import { AsyncLocalStorage } from "node:async_hooks";

import type { CorrelationId } from "./correlation-id";

export type RequestContext = Readonly<{
  correlationId: CorrelationId;
  organizationId?: string;
  actorId?: string;
}>;

const requestContextStorage = new AsyncLocalStorage<RequestContext>();

export function runWithRequestContext<Value>(
  context: RequestContext,
  callback: () => Value,
): Value {
  return requestContextStorage.run(Object.freeze({ ...context }), callback);
}

export function getRequestContext(): RequestContext | undefined {
  return requestContextStorage.getStore();
}
