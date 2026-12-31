import { ENHANCE_PROMPT_SYSTEM } from "@theme/lib/ai/prompts";
import { baseProviderOptions, myProvider } from "@theme/lib/ai/providers";
import { handleError } from "@theme/lib/error-response";
import { requireSubscriptionOrFreeUsage } from "@theme/lib/subscription";
import { AIPromptData } from "@theme/types/ai";
import { buildUserContentPartsFromPromptData } from "@theme/utils/ai/message-converter";
import { smoothStream, streamText } from "ai";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await requireSubscriptionOrFreeUsage(req);

    const body = await req.json();
    const { prompt: _prompt, promptData }: { prompt: string; promptData: AIPromptData } = body;
    const userContentParts = buildUserContentPartsFromPromptData(promptData);

    const result = streamText({
      system: ENHANCE_PROMPT_SYSTEM,
      messages: [
        {
          role: "user",
          content: userContentParts,
        },
      ],
      model: myProvider.languageModel("prompt-enhancement"),
      providerOptions: baseProviderOptions,
      experimental_transform: smoothStream({
        delayInMs: 10,
        chunking: "word",
      }),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    return handleError(error, { route: "/api/enhance-prompt" });
  }
}
