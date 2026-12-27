import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  const [{ logger }, { correlationId, runWithRequestContext }] =
    await Promise.all([
      import("@/lib/observability/server-logger"),
      import("@/lib/observability"),
    ]);
  const header = request.headers["x-correlation-id"];
  const requestCorrelationId = correlationId(
    Array.isArray(header) ? header[0] : header,
  );
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String(error.digest)
      : undefined;

  runWithRequestContext({ correlationId: requestCorrelationId }, () => {
    logger.error("Unhandled server request error", {
      error,
      method: request.method,
      routerKind: context.routerKind,
      routePath: context.routePath,
      routeType: context.routeType,
      renderSource: context.renderSource,
      ...(digest === undefined ? {} : { digest }),
    });
  });
};
