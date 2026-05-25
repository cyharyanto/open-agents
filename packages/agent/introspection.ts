import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

const SERVICE_NAME = "open-agents-coding-agent";

let introspectionIntegration: IntrospectionAISDKIntegration | undefined;

function getIntrospectionIntegration() {
  if (!process.env.INTROSPECTION_TOKEN) {
    return undefined;
  }

  introspectionIntegration ??= new IntrospectionAISDKIntegration({
    serviceName: SERVICE_NAME,
  });

  return introspectionIntegration;
}

export interface IntrospectionTelemetryOptions {
  agentName: string;
  conversationId?: string;
}

export function createIntrospectionTelemetry({
  agentName,
  conversationId,
}: IntrospectionTelemetryOptions) {
  const integration = getIntrospectionIntegration();

  if (!integration) {
    return undefined;
  }

  // TODO: Remove this note after the SDK emits gen_ai.provider.name in
  // addition to its current gen_ai.system provider attribute.
  return {
    isEnabled: true,
    functionId: agentName,
    metadata: {
      ...(conversationId
        ? { "gen_ai.conversation.id": conversationId }
        : {}),
      "gen_ai.agent.name": agentName,
    },
    integrations: [integration],
  };
}

export async function flushIntrospectionTelemetry(): Promise<void> {
  const integration = getIntrospectionIntegration();

  if (!integration) {
    return;
  }

  await integration.forceFlush();
}
