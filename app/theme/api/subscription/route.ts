import { getCurrentUserId, logError } from "@theme/lib/shared";
import { validateSubscriptionAndUsage } from "@theme/lib/subscription";
import { SubscriptionStatus } from "@theme/types/subscription";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    const { isSubscribed, requestsRemaining, requestsUsed } =
      await validateSubscriptionAndUsage(userId);

    const response: SubscriptionStatus = {
      isSubscribed,
      requestsRemaining,
      requestsUsed,
    };

    return NextResponse.json(response);
  } catch (error) {
    logError(error as Error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
