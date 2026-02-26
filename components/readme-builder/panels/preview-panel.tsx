import type React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Eye, Monitor, Moon, Smartphone, Sun } from "lucide-react";

import { SectionLabel } from "@/components/readme-builder/section-label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type PreviewPanelProps = {
  markdown: string;
  previewSurface: "light" | "dark";
  setPreviewSurface: React.Dispatch<React.SetStateAction<"light" | "dark">>;
  previewWidth: "desktop" | "mobile";
  setPreviewWidth: React.Dispatch<React.SetStateAction<"desktop" | "mobile">>;
  diffPreview: string;
};

export function PreviewPanel({
  markdown,
  previewSurface,
  setPreviewSurface,
  previewWidth,
  setPreviewWidth,
  diffPreview,
}: PreviewPanelProps) {
  return (
    <Card>
      <CardHeader>
        <SectionLabel icon={Eye}>Preview</SectionLabel>
        <CardTitle>Live Preview + Diff</CardTitle>
        <CardDescription>Preview in light/dark and compare changes.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-border/30 bg-muted/10 p-0.5">
            <button
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs transition ${previewSurface === "light" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setPreviewSurface("light")}
            >
              <Sun className="size-3" /> Light
            </button>
            <button
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs transition ${previewSurface === "dark" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setPreviewSurface("dark")}
            >
              <Moon className="size-3" /> Dark
            </button>
          </div>
          <div className="flex rounded-lg border border-border/30 bg-muted/10 p-0.5">
            <button
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs transition ${previewWidth === "desktop" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setPreviewWidth("desktop")}
            >
              <Monitor className="size-3" /> Desktop
            </button>
            <button
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs transition ${previewWidth === "mobile" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setPreviewWidth("mobile")}
            >
              <Smartphone className="size-3" /> Mobile
            </button>
          </div>
        </div>
        <div className={`rounded-xl border border-border/30 p-4 ${previewSurface === "dark" ? "bg-[oklch(0.12_0.01_265)]" : "bg-[oklch(0.98_0.005_90)]"}`}>
          <div
            className={`markdown-preview ${previewSurface === "dark" ? "text-zinc-100" : "text-zinc-900"} ${
              previewWidth === "mobile" ? "mx-auto max-w-sm" : "max-w-none"
            } rounded-lg border ${previewSurface === "dark" ? "border-zinc-800 bg-zinc-900" : "border-zinc-200 bg-white"} p-5`}
          >
            {markdown ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
            ) : (
              <p className="text-xs text-muted-foreground">Generate README to preview.</p>
            )}
          </div>
        </div>
        <label className="space-y-1.5 text-xs text-muted-foreground">
          <span className="font-medium">Diff Preview (last saved vs current)</span>
          <Textarea value={diffPreview} readOnly className="min-h-32 bg-background/30 font-mono text-[11px]" />
        </label>
      </CardContent>
    </Card>
  );
}
