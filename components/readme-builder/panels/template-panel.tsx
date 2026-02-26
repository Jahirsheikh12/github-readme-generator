import type React from "react";
import { motion } from "motion/react";
import { WandSparkles } from "lucide-react";

import { SectionLabel } from "@/components/readme-builder/section-label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { TemplatePreset } from "@/lib/readme";

type TemplatePanelProps = {
  templatePresets: TemplatePreset[];
  selectedTemplateId: string;
  setSelectedTemplateId: React.Dispatch<React.SetStateAction<string>>;
  onApplyTemplate: () => void;
  disableBusy: boolean;
};

export function TemplatePanel({
  templatePresets,
  selectedTemplateId,
  setSelectedTemplateId,
  onApplyTemplate,
  disableBusy,
}: TemplatePanelProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
      <Card>
        <CardHeader>
          <SectionLabel icon={WandSparkles}>Templates</SectionLabel>
          <CardTitle>Template Marketplace</CardTitle>
          <CardDescription>Apply premium starter packs by profile intent.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <select
              value={selectedTemplateId}
              onChange={(event) => setSelectedTemplateId(event.target.value)}
            >
              {templatePresets.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={onApplyTemplate} disabled={disableBusy}>
              <WandSparkles className="size-3.5" />
              Apply Template
            </Button>
          </div>
          {templatePresets
            .filter((template) => template.id === selectedTemplateId)
            .map((template) => (
              <p key={template.id} className="text-xs text-muted-foreground">
                {template.description}
              </p>
            ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}
