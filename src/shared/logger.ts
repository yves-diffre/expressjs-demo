import { type LogRecord, SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-proto";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from "@opentelemetry/semantic-conventions";
import { env } from "./env";

const instance = new LoggerProvider({
  processors: [
    new BatchLogRecordProcessor({
      exporter: new OTLPLogExporter({
        url: env.otel.logsUrl,
      }),
    }),
  ],
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: env.app.name,
    [ATTR_SERVICE_VERSION]: env.app.version,
  }),
}).getLogger("default");

function emit(
  type: keyof typeof SeverityNumber,
  message: LogRecord["body"],
  meta?: Omit<LogRecord, "body" | "severityNumber" | "severityText">,
) {
  /* istanbul ignore next */
  if (env.app.debug) {
    console.debug(type, message, meta); // sonda-ignore: js/no-console
  }

  return instance.emit({
    body: message,
    severityNumber: SeverityNumber[type],
    severityText: type,
    ...meta,
  });
}

export const logger = {
  instance,
  emit,
};
