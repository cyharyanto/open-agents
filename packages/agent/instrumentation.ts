import { IntrospectionAISDKIntegration } from "@introspection-sdk/introspection-node";

let introspectionIntegration: IntrospectionAISDKIntegration | undefined;

export function getIntrospectionAISDKIntegration() {
  if (!process.env.INTROSPECTION_TOKEN) {
    return undefined;
  }

  introspectionIntegration ??= new IntrospectionAISDKIntegration({
    serviceName: "open-agent-web",
  });

  return introspectionIntegration;
}
