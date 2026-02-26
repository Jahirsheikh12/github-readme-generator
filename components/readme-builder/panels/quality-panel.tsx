import { motion } from "motion/react";
import { BarChart3 } from "lucide-react";

import { SectionLabel } from "@/components/readme-builder/section-label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { RecommendationItem, ReadmeScore } from "@/lib/types";

type QualityPanelProps = {
  quality: ReadmeScore;
  qualityLabel: string;
  qualityColor: string;
  recommendations: RecommendationItem[];
};

export function QualityPanel({
  quality,
  qualityLabel,
  qualityColor,
  recommendations,
}: QualityPanelProps) {
  return (
    <Card>
      <CardHeader>
        <SectionLabel icon={BarChart3}>Quality</SectionLabel>
        <CardTitle>Quality + Recommendations</CardTitle>
        <CardDescription>
          <span className={qualityColor}>{qualityLabel}</span> ({quality.score}/100)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="h-2 overflow-hidden rounded-full bg-muted/40">
          <motion.div
            className="h-full rounded-full"
            style={{
              background:
                quality.score >= 85
                  ? "oklch(0.7 0.14 145)"
                  : quality.score >= 65
                    ? "oklch(0.82 0.12 75)"
                    : "oklch(0.65 0.22 25)",
              width: `${quality.score}%`,
            }}
            initial={{ width: 0 }}
            animate={{ width: `${quality.score}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
        <div className="space-y-2">
          {quality.categories.map((category) => (
            <div
              key={category.key}
              className="rounded-lg border border-border/30 bg-muted/10 p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-foreground">{category.label}</span>
                <span className="text-muted-foreground">
                  {category.score}/{category.maxScore}
                </span>
              </div>
              <p className="mt-1 text-muted-foreground">{category.summary}</p>
              {category.fixes.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
                  {category.fixes.map((fix) => (
                    <li key={fix}>{fix}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-border/30 bg-muted/10 p-3">
          <p className="mb-1.5 text-xs font-medium text-foreground">Smart Recommendations</p>
          {recommendations.length ? (
            <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
              {recommendations.map((item) => (
                <li key={item.id}>
                  {item.title}: {item.detail}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">No urgent recommendations.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
