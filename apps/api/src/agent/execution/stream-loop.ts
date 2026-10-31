import {
  consumeStream,
  createStepFinishHandler,
  type StreamContext,
} from "./stream-handler.js";

export function detectRepetitiveLoop(passSteps: any[]): boolean {
  const recentToolSignatures = passSteps
    .flatMap((s) => s.toolCalls || [])
    .map(
      (tc: any) =>
        `${tc.toolName}:${JSON.stringify(tc.input ?? tc.args ?? null)}`,
    );

  return (
    recentToolSignatures.length >= 3 &&
    recentToolSignatures.every((sig) => sig === recentToolSignatures[0])
  );
}

export function sanitizeToolResponseMessages(responseMessages: any[]): any[] {
  return (responseMessages || []).map((msg: any) => {
    if (msg.role === "tool" && Array.isArray(msg.content)) {
      return {
        ...msg,
        content: msg.content.map((part: any) => {
          if (
            part.type === "tool-result" &&
            typeof part.result === "string" &&
            part.result.length > 30000
          ) {
            return {
              ...part,
              result: `${part.result.slice(0, 30000)}\n\n[...output truncated for context limit...]`,
            };
          }
          return part;
        }),
      };
    }
    return msg;
  });
}

export async function runAgentStreamLoop(params: {
  agent: any;
  inputMessages: any[];
  ctx: StreamContext;
}) {
  const { agent, inputMessages, ctx } = params;
  const MAX_CONTINUATION_PASSES = 100;
  let finalText = "";
  let totalStepsCount = 0;
  const aggregatedUsage = {
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
  };

  let activeInputMessages = [...inputMessages];

  for (let pass = 0; pass < MAX_CONTINUATION_PASSES; pass++) {
    if (ctx.abortController.signal.aborted) break;

    const streamResult = await agent.stream({
      messages: activeInputMessages as any,
      abortSignal: ctx.abortController.signal,
      onStepFinish: createStepFinishHandler(ctx),
    });

