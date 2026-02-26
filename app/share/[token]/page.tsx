import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { GitBranch } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";

export const dynamic = "force-dynamic";

export default async function SharePage(props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  const convex = getConvexClient();
  const share = await convex.query(convexFunctions.publicShares.getByToken, { token });

  if (!share) {
    return (
      <main className="premium-grid mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-8">
        <Card className="spotlight w-full">
          <CardHeader>
            <CardTitle>Shared README Not Found</CardTitle>
            <CardDescription>The share link may be invalid or expired.</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return (
    <main className="premium-grid mx-auto min-h-screen w-full max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
          <GitBranch className="size-4 text-primary" />
        </div>
        <span className="section-title text-base tracking-tight text-foreground">
          README Studio
        </span>
      </div>

      <Card className="spotlight overflow-hidden">
        <CardHeader>
          <CardTitle>{share.title}</CardTitle>
          <CardDescription>
            Shared at {new Date(share.createdAt).toLocaleString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="markdown-preview rounded-xl border border-border/30 bg-muted/10 p-6 backdrop-blur-sm">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{share.markdown}</ReactMarkdown>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
