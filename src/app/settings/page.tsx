import type { Metadata } from "next";

import { InstallPrompt } from "@/components/install-prompt";
import { LearnerDetailsForm } from "@/components/learner-details-form";
import { PushToggle } from "@/components/push-toggle";
import { TeacherIntroForm } from "@/components/teacher-intro-form";
import { ThemeSetting } from "@/components/theme-setting";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
export const metadata: Metadata = {
  title: "Settings",
  description: "Appearance and notification preferences for Unstack Learning.",
  robots: { index: false, follow: false },
};

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Appearance and notification preferences for this device.
        </p>
      </div>

      <TeacherIntroForm />

      <LearnerDetailsForm />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>
            Light, dark, or follow your system. Stored in this browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeSetting />
        </CardContent>
      </Card>

      <InstallPrompt />

      <PushToggle />
    </div>
  );
}
