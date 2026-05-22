import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

const introspection = new IntrospectionAISDKIntegration({
  serviceName: "open-agents-web",
});

export function createIntrospectionTelemetry(params: {
  agentName: string;
  conversationId?: string;
}) {
  return {
    isEnabled: true,
    functionId: params.agentName,
    metadata: params.conversationId
      ? { "gen_ai.conversation.id": params.conversationId }
      : undefined,
    integrations: [introspection],
  };
}

export { introspection };
