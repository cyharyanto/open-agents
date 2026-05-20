import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

type IntrospectionTelemetryOptions = {
  agentName: string;
  conversationId?: string;
};

let integration: IntrospectionAISDKIntegration | undefined;

function getIntegration() {
  if (!process.env.INTROSPECTION_TOKEN) {
    return undefined;
  }

  integration ??= new IntrospectionAISDKIntegration({
    serviceName: process.env.INTROSPECTION_SERVICE_NAME ?? "open-agents-web",
  });

  return integration;
}

export function getIntrospectionTelemetry({
  agentName,
  conversationId,
}: IntrospectionTelemetryOptions) {
  const introspection = getIntegration();

  if (!introspection) {
    return undefined;
  }

  return {
    isEnabled: true,
    functionId: agentName,
    metadata: {
      ...(conversationId ? { "gen_ai.conversation.id": conversationId } : {}),
    },
    integrations: [introspection],
  };
}
