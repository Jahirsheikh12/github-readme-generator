"use client";

import { signIn, signOut, useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";

export function AuthControls() {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <Button size="lg" onClick={() => signIn("github")}>
        Continue with GitHub
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">@{session.user.username}</span>
      <Button variant="outline" onClick={() => signOut()}>
        Logout
      </Button>
    </div>
  );
}
