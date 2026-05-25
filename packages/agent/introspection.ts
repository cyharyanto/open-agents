import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";
import type { TelemetrySettings } from "ai";

const integrationCache = new Map<string, IntrospectionAISDKIntegration>();

export interface BuildIntrospectionTelemetryOptions {
  functionId: string;
  conversationId?: string;
}

export type FlushIntrospectionTelemetryOptions =
  BuildIntrospectionTelemetryOptions;

const getIntegrationCacheKey = (functionId: string, conversationId: string) =>
  `${functionId}:${conversationId}`;

export function buildIntrospectionTelemetry({
  functionId,
  conversationId,
}: BuildIntrospectionTelemetryOptions): TelemetrySettings | undefined {
  if (!conversationId || !process.env.INTROSPECTION_TOKEN) {
    return undefined;
  }

  const cacheKey = getIntegrationCacheKey(functionId, conversationId);
  let integration = integrationCache.get(cacheKey);

  if (!integration) {
    integration = new IntrospectionAISDKIntegration({
      serviceName:
        process.env.INTROSPECTION_SERVICE_NAME ?? "open-agents-web",
    });
    integrationCache.set(cacheKey, integration);
  }

  return {
    isEnabled: true,
    functionId,
    metadata: {
      "gen_ai.conversation.id": conversationId,
    },
    integrations: [integration],
  };
}

export async function flushIntrospectionTelemetry({
  functionId,
  conversationId,
}: FlushIntrospectionTelemetryOptions): Promise<void> {
  if (!conversationId || !process.env.INTROSPECTION_TOKEN) {
    return;
  }

  const integration = integrationCache.get(
    getIntegrationCacheKey(functionId, conversationId),
  );

  if (!integration) {
    return;
  }

  try {
    await integration.forceFlush();
  } catch (error) {
    console.warn("[introspection] Failed to flush telemetry", {
      functionId,
      conversationId,
      error,
    });
  }
}
