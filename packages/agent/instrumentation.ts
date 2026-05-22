import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

let aiSdkIntegration: IntrospectionAISDKIntegration | null | undefined;

function getAISDKIntegration(): IntrospectionAISDKIntegration | undefined {
  if (aiSdkIntegration !== undefined) {
    return aiSdkIntegration ?? undefined;
  }

  if (!process.env.INTROSPECTION_TOKEN) {
    aiSdkIntegration = null;
    return undefined;
  }

  aiSdkIntegration = new IntrospectionAISDKIntegration({
    serviceName: "open-agents-web",
  });
  return aiSdkIntegration;
}

export function buildTelemetry(agentName: string, conversationId?: string) {
  const integration = getAISDKIntegration();
  if (!integration) {
    return undefined;
  }

  return {
    isEnabled: true,
    functionId: agentName,
    metadata: conversationId
      ? {
          "gen_ai.conversation.id": conversationId,
        }
      : undefined,
    integrations: [integration],
  };
}

