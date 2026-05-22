import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";
import type { TelemetrySettings } from "ai";

export const introspectionIntegration = new IntrospectionAISDKIntegration({
  serviceName: "open-agents-web",
});

export function createAgentTelemetry({
  agentName,
  conversationId,
}: {
  agentName: string;
  conversationId: string;
}): TelemetrySettings {
  return {
    isEnabled: true,
    functionId: agentName,
    metadata: {
      "gen_ai.agent.name": agentName,
      "gen_ai.conversation.id": conversationId,
    },
    integrations: [introspectionIntegration],
  };
}
