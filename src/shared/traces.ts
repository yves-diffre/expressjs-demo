import { type Span, SpanStatusCode, trace } from "@opentelemetry/api";

function getTracer(tracerName: string) {
  const tracer = trace.getTracer(tracerName);
  return {
    startActiveSpan: <T>(spanName: string, fn: (span: Span) => T | Promise<T>) => {
      return tracer.startActiveSpan(spanName, async (span) => {
        try {
          return await fn(span);
        } catch (error) {
          /* istanbul ignore next */
          const exception = error instanceof Error ? error : new Error(String(error));
          span.recordException(exception);
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: exception.message,
          });

          throw error;
        } finally {
          span.end();
        }
      });
    },
    startSpan: tracer.startSpan.bind(tracer),
  };
}

export const traces = {
  getTracer,
};
