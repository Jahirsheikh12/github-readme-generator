import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
      <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-8">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Shared README Not Found</CardTitle>
            <CardDescription>The share link may be invalid or expired.</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-6">
      <Card>
        <CardHeader>
          <CardTitle>{share.title}</CardTitle>
          <CardDescription>
            Shared at {new Date(share.createdAt).toLocaleString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="markdown-preview rounded-md border bg-card p-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{share.markdown}</ReactMarkdown>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
