import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";
import type { TelemetrySettings } from "ai";

const integrationCache = new Map<string, IntrospectionAISDKIntegration>();

export interface BuildIntrospectionTelemetryOptions {
  functionId: string;
  conversationId?: string;
}

export function buildIntrospectionTelemetry({
  functionId,
  conversationId,
}: BuildIntrospectionTelemetryOptions): TelemetrySettings | undefined {
  if (!conversationId || !process.env.INTROSPECTION_TOKEN) {
    return undefined;
  }

  const cacheKey = `${functionId}:${conversationId}`;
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
