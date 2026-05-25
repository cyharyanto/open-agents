import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-proto";
import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

const SERVICE_NAME = "open-coding-agent";
const DEFAULT_BASE_URL = "https://otel.introspection.dev";

export type IntrospectionTelemetryOptions = {
  agentName: string;
  conversationId?: string;
};

type ReadableSpan = {
  attributes?: Record<string, unknown>;
};

type ExportCallback = (result: { code: number; error?: Error }) => void;

type SpanExporter = {
  export: (spans: ReadableSpan[], callback: ExportCallback) => void;
  shutdown: () => Promise<void>;
};

let integration: IntrospectionAISDKIntegration | undefined;

function buildEndpoint(baseUrl: string) {
  return baseUrl.endsWith("/v1/traces")
    ? baseUrl
    : `${baseUrl.replace(/\/$/, "")}/v1/traces`;
}

function createProviderNameRewriteExporter(token: string): SpanExporter {
  const baseUrl = process.env.INTROSPECTION_BASE_URL ?? DEFAULT_BASE_URL;
  const exporter = new OTLPTraceExporter({
    url: buildEndpoint(baseUrl),
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return {
    export(spans, callback) {
      for (const span of spans) {
        const attributes = span.attributes;
        if (!attributes) {
          continue;
        }

        attributes["gen_ai.provider.name"] ??= attributes["gen_ai.system"];
      }

      exporter.export(spans as Parameters<typeof exporter.export>[0], callback);
    },
    shutdown() {
      return exporter.shutdown();
    },
  };
}

export function getIntrospectionAISDKIntegration() {
  const token = process.env.INTROSPECTION_TOKEN;
  if (!token) {
    return undefined;
  }

  integration ??= new IntrospectionAISDKIntegration({
    token,
    serviceName: SERVICE_NAME,
    advanced: {
      spanExporter: createProviderNameRewriteExporter(token) as never,
      useSimpleSpanProcessor:
        token.startsWith("intro_dev") || token.startsWith("intro_staging"),
    },
  });

  return integration;
}

export function createIntrospectionTelemetry({
  agentName,
  conversationId,
}: IntrospectionTelemetryOptions) {
  const introspection = getIntrospectionAISDKIntegration();
  if (!introspection) {
    return undefined;
  }

  return {
    isEnabled: true,
    functionId: agentName,
    metadata: {
      "gen_ai.conversation.id": conversationId,
    },
    integrations: [introspection],
  };
}
