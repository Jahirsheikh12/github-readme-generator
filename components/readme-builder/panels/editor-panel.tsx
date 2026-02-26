import type React from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  GripVertical,
  Layers,
  Lock,
  Plus,
  Power,
  RefreshCw,
  Unlock,
} from "lucide-react";

import { SectionLabel } from "@/components/readme-builder/section-label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ReadmeBlock } from "@/lib/types";

type EditorPanelProps = {
  blocks: ReadmeBlock[];
  isGenerating: boolean;
  newSectionType: ReadmeBlock["type"];
  setNewSectionType: React.Dispatch<React.SetStateAction<ReadmeBlock["type"]>>;
  missingSectionTypes: Array<ReadmeBlock["type"]>;
  allSectionTypes: Array<ReadmeBlock["type"]>;
  onAddSection: () => void;
  draggingId: string | null;
  setDraggingId: React.Dispatch<React.SetStateAction<string | null>>;
  onReorderBlocks: (fromId: string, toId: string) => void;
  onUpdateBlock: (blockId: string, updater: (current: ReadmeBlock) => ReadmeBlock) => void;
  onMoveBlock: (blockId: string, direction: "up" | "down") => void;
  onRegenerateBlock: (blockId: string) => void;
  canRegenerate: boolean;
};

export function EditorPanel({
  blocks,
  isGenerating,
  newSectionType,
  setNewSectionType,
  missingSectionTypes,
  allSectionTypes,
  onAddSection,
  draggingId,
  setDraggingId,
  onReorderBlocks,
  onUpdateBlock,
  onMoveBlock,
  onRegenerateBlock,
  canRegenerate,
}: EditorPanelProps) {
  return (
    <Card>
      <CardHeader>
        <SectionLabel icon={Layers}>Editor</SectionLabel>
        <CardTitle>Sections</CardTitle>
        <CardDescription>Edit each section and reorder by drag-and-drop.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border/30 bg-muted/10 p-2.5">
          <select
            className="h-8 rounded-lg border border-border/40 bg-muted/30 px-2 text-xs backdrop-blur-sm"
            value={newSectionType}
            onChange={(event) => setNewSectionType(event.target.value as ReadmeBlock["type"])}
          >
            {(missingSectionTypes.length ? missingSectionTypes : allSectionTypes).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <Button variant="outline" size="sm" onClick={onAddSection}>
            <Plus className="size-3.5" />
            Add Section
          </Button>
        </div>

        {!blocks.length && !isGenerating ? (
          <div className="rounded-xl border border-dashed border-border/30 p-6 text-center text-xs text-muted-foreground">
            No sections yet. Click Generate to start.
          </div>
        ) : null}

        {blocks.map((block, index) => (
          <motion.div
            layout
            key={block.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            draggable
            onDragStart={() => setDraggingId(block.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (draggingId) {
                onReorderBlocks(draggingId, block.id);
                setDraggingId(null);
              }
            }}
            className={`space-y-2.5 rounded-xl border p-3 transition-colors ${
              block.enabled
                ? "border-border/40 bg-muted/10"
                : "border-border/20 bg-muted/5 opacity-60"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <GripVertical className="size-4 cursor-grab text-muted-foreground/50" />
              <Input
                value={block.title}
                onChange={(event) =>
                  onUpdateBlock(block.id, (current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                className="h-7 min-w-[140px] flex-1 text-xs font-medium"
              />
              <Button
                variant={block.enabled ? "default" : "outline"}
                size="xs"
                onClick={() =>
                  onUpdateBlock(block.id, (current) => ({
                    ...current,
                    enabled: !current.enabled,
                  }))
                }
              >
                {block.enabled ? <Eye className="size-3" /> : <Power className="size-3" />}
              </Button>
              <Button
                variant={block.locked ? "secondary" : "outline"}
                size="xs"
                onClick={() =>
                  onUpdateBlock(block.id, (current) => ({
                    ...current,
                    locked: !current.locked,
                  }))
                }
              >
                {block.locked ? <Lock className="size-3" /> : <Unlock className="size-3" />}
              </Button>
              <Button
                variant="outline"
                size="xs"
                disabled={!canRegenerate || block.locked}
                onClick={() => onRegenerateBlock(block.id)}
              >
                <RefreshCw className="size-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => onMoveBlock(block.id, "up")}
                disabled={index === 0}
              >
                <ArrowUp className="size-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => onMoveBlock(block.id, "down")}
                disabled={index === blocks.length - 1}
              >
                <ArrowDown className="size-3" />
              </Button>
            </div>

            <Textarea
              value={block.content}
              disabled={block.locked}
              className="min-h-24 bg-background/30 font-mono text-[11px]"
              onChange={(event) =>
                onUpdateBlock(block.id, (current) => ({
                  ...current,
                  content: event.target.value,
                }))
              }
            />
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
