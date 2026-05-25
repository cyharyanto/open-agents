import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

const SERVICE_NAME = "open-coding-agent";
const DEFAULT_BASE_URL = "https://otel.introspection.dev";

export type IntrospectionTelemetryOptions = {
  agentName: string;
  conversationId?: string;
};

type TelemetryEvent = {
  model?: {
    provider?: string;
  };
  stepNumber?: number;
};

type AttributeSpan = {
  setAttribute?: (name: string, value: string) => void;
};

type GenerationState = {
  rootSpan?: AttributeSpan;
  stepSpans?: Map<number, AttributeSpan>;
};

let integration: IntrospectionAISDKIntegration | undefined;

class ProviderNameIntrospectionIntegration extends IntrospectionAISDKIntegration {
  constructor(
    options: ConstructorParameters<typeof IntrospectionAISDKIntegration>[0],
  ) {
    super(options);

    const onStart = this.onStart;
    this.onStart = (event: unknown) => {
      onStart(event);
      const provider = (event as TelemetryEvent).model?.provider;
      const generation = (this as unknown as { _generation?: GenerationState })
        ._generation;
      setProviderName(generation?.rootSpan, provider);
    };

    const onStepStart = this.onStepStart;
    this.onStepStart = (event: unknown) => {
      onStepStart(event);
      this.setStepProviderName(event);
    };

    const onStepFinish = this.onStepFinish;
    this.onStepFinish = (event: unknown) => {
      this.setStepProviderName(event);
      onStepFinish(event);
    };
  }

  private setStepProviderName(event: unknown) {
    const e = event as TelemetryEvent;
    const generation = (this as unknown as { _generation?: GenerationState })
      ._generation;
    const stepNumber = e.stepNumber ?? 0;
    setProviderName(generation?.stepSpans?.get(stepNumber), e.model?.provider);
  }
}

function setProviderName(span: AttributeSpan | undefined, provider?: string) {
  if (provider) {
    span?.setAttribute?.("gen_ai.provider.name", provider);
  }
}

export function getIntrospectionAISDKIntegration() {
  const token = process.env.INTROSPECTION_TOKEN;
  if (!token) {
    return undefined;
  }

  integration ??= new ProviderNameIntrospectionIntegration({
    token,
    serviceName: SERVICE_NAME,
    baseUrl: process.env.INTROSPECTION_BASE_URL ?? DEFAULT_BASE_URL,
    advanced: {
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
