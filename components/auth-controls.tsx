"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { motion } from "motion/react";
import { Github, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

export function AuthControls() {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Button
          size="lg"
          className="min-w-48 gap-2.5 bg-foreground text-background hover:bg-foreground/90 shadow-[0_0_30px_-8px_oklch(0.82_0.12_75_/_0.4)] hover:shadow-[0_0_40px_-6px_oklch(0.82_0.12_75_/_0.6)]"
          onClick={() => signIn("github")}
        >
          <Github className="size-4" />
          Continue with GitHub
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-muted/30 p-1.5 backdrop-blur-md">
      <span className="px-2 text-xs text-muted-foreground font-medium">@{session.user.username}</span>
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 text-muted-foreground hover:text-foreground"
        onClick={() => signOut()}
      >
        <LogOut className="size-3.5" />
        Logout
      </Button>
    </div>
  );
}
