import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

let introspection: IntrospectionAISDKIntegration | undefined;

function getIntrospectionIntegration() {
  if (!process.env.INTROSPECTION_TOKEN) {
    return undefined;
  }

  introspection ??= new IntrospectionAISDKIntegration({
    serviceName: "open-agents-web",
  });
  return introspection;
}

export function createAgentTelemetry({
  agentName,
  conversationId,
}: {
  agentName: string;
  conversationId?: string;
}) {
  const integration = getIntrospectionIntegration();
  if (!integration) {
    return undefined;
  }

  return {
    isEnabled: true,
    functionId: agentName,
    metadata: conversationId
      ? { "gen_ai.conversation.id": conversationId }
      : undefined,
    integrations: [integration],
  };
}
