import type React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCheck, Sparkles } from "lucide-react";

import { SectionLabel } from "@/components/readme-builder/section-label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { OnboardingProfile } from "@/lib/types";

type OnboardingPanelProps = {
  onboardingOpen: boolean;
  setOnboardingOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onboarding: OnboardingProfile;
  setOnboarding: React.Dispatch<React.SetStateAction<OnboardingProfile>>;
  onApplyOnboarding: () => void;
  disableBusy: boolean;
};

export function OnboardingPanel({
  onboardingOpen,
  setOnboardingOpen,
  onboarding,
  setOnboarding,
  onApplyOnboarding,
  disableBusy,
}: OnboardingPanelProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
      <Card>
        <CardHeader>
          <div className="flex w-full items-center justify-between">
            <div>
              <SectionLabel icon={Sparkles}>Quick Setup</SectionLabel>
              <CardTitle>Onboarding Wizard</CardTitle>
              <CardDescription>Set goals and audience in under 2 minutes.</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => setOnboardingOpen((value) => !value)}>
              {onboardingOpen ? "Collapse" : "Edit"}
            </Button>
          </div>
        </CardHeader>
        <AnimatePresence>
          {onboardingOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-3">
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="space-y-1.5 text-xs text-muted-foreground">
                    <span className="font-medium">Goal</span>
                    <Input
                      value={onboarding.goal}
                      onChange={(event) =>
                        setOnboarding((current) => ({ ...current, goal: event.target.value }))
                      }
                    />
                  </label>
                  <label className="space-y-1.5 text-xs text-muted-foreground">
                    <span className="font-medium">Tone</span>
                    <select
                      value={onboarding.tone}
                      onChange={(event) =>
                        setOnboarding((current) => ({
                          ...current,
                          tone: event.target.value as OnboardingProfile["tone"],
                        }))
                      }
                    >
                      <option value="professional">Professional</option>
                      <option value="friendly">Friendly</option>
                      <option value="bold">Bold</option>
                    </select>
                  </label>
                  <label className="space-y-1.5 text-xs text-muted-foreground">
                    <span className="font-medium">Audience</span>
                    <select
                      value={onboarding.audience}
                      onChange={(event) =>
                        setOnboarding((current) => ({
                          ...current,
                          audience: event.target.value as OnboardingProfile["audience"],
                        }))
                      }
                    >
                      <option value="developers">Developers</option>
                      <option value="recruiters">Recruiters</option>
                      <option value="founders">Founders</option>
                    </select>
                  </label>
                </div>
                <Button size="sm" onClick={onApplyOnboarding} disabled={disableBusy}>
                  <CheckCheck className="size-3.5" />
                  Apply Onboarding
                </Button>
              </CardContent>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}
