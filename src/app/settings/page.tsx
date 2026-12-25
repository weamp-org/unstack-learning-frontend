import type { Metadata } from "next";

import { InstallPrompt } from "@/components/install-prompt";
import { LearnerDetailsForm } from "@/components/learner-details-form";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { PushToggle } from "@/components/push-toggle";
import { RequireRoles } from "@/components/require-roles";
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
    <RequireRoles roles={["STUDENT", "TEACHER", "ADMIN"]}>
      <PageShell width="narrow">
        <PageHeader
          eyebrow="Account"
          title="Settings"
          description="Appearance and notification preferences for this device."
        />

        <TeacherIntroForm />

        <LearnerDetailsForm />

        <Card>
          <CardHeader>
            <CardTitle className="font-semibold tracking-tight">
              Appearance
            </CardTitle>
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
      </PageShell>
    </RequireRoles>
  );
}
