import type React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Command, Save, Send, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type CommandPaletteProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onGenerate: () => Promise<void>;
  onSave: () => Promise<void>;
  onPublish: () => Promise<void>;
};

export function CommandPalette({
  open,
  setOpen,
  onGenerate,
  onSave,
  onPublish,
}: CommandPaletteProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <Card className="w-full max-w-md border-primary/15 shadow-[0_0_60px_-20px_oklch(0.82_0.12_75_/_0.2)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Command className="size-4 text-primary" />
                Command Palette
              </CardTitle>
              <CardDescription>Quick actions for power users.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void onGenerate();
                  setOpen(false);
                }}
              >
                <Zap className="size-3.5" />
                Generate
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void onSave();
                  setOpen(false);
                }}
              >
                <Save className="size-3.5" />
                Save
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void onPublish();
                  setOpen(false);
                }}
              >
                <Send className="size-3.5" />
                Publish
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
                Close
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
