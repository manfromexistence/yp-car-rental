"use client";

import { AuthDialog } from "@theme/app/(auth)/components/auth-dialog";
import { useAuthStore } from "@theme/store/auth-store";
import { useEffect } from "react";
import { authClient } from "@theme/lib/auth-client";
import { executePostLoginAction } from "@theme/hooks/use-post-login-action";
import { usePostHog } from "posthog-js/react";

export function AuthDialogWrapper() {
  const { isOpen, mode, closeAuthDialog, postLoginAction, clearPostLoginAction } = useAuthStore();
  const { data: session } = authClient.useSession();
  const posthog = usePostHog();

  useEffect(() => {
    if (isOpen && session) {
      closeAuthDialog();
    }

    if (session && session.user && session.user.email) {
      // Identify user with PostHog
      posthog.identify(session.user.email, {
        name: session.user.name,
        email: session.user.email,
      });
    }

    if (session && postLoginAction) {
      // Execute action immediately - the system will now handle waiting for handlers
      executePostLoginAction(postLoginAction);
      clearPostLoginAction();
    }
  }, [session, isOpen, closeAuthDialog, postLoginAction, clearPostLoginAction, posthog]);

  return (
    <AuthDialog
      open={isOpen}
      onOpenChange={closeAuthDialog}
      initialMode={mode}
      postLoginActionType={postLoginAction?.type}
    />
  );
}
