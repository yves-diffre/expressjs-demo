import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-proto";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-proto";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from "@opentelemetry/semantic-conventions";
import { env } from "../src/shared/env";
import { logger } from "../src/shared/logger";

const sdk = new NodeSDK({
  instrumentations: [getNodeAutoInstrumentations()],
  metricReaders: [
    new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter({
        url: env.otel.metricsUrl,
      }),
    }),
  ],
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: env.app.name,
    [ATTR_SERVICE_VERSION]: env.app.version,
  }),
  traceExporter: new OTLPTraceExporter({
    url: env.otel.tracesUrl,
  }),
});

logger.emit("INFO", "Instrumentation is starting");
sdk.start();

for (const eventName of ["SIGINT", "SIGTERM"]) {
  process.on(eventName, async () => {
    try {
      logger.emit("INFO", "Instrumentation is shutting down");
      await sdk.shutdown();
    } catch (error) {
      logger.emit("ERROR", "Instrumentation shutdown failed", {
        exception: error,
      });
    } finally {
      logger.emit("INFO", "Instrumentation was shut down");
      process.exit(0);
    }
  });
}
