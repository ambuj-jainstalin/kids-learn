import type { Activity } from "@kidz-learn/shared";
import { PhoneShell } from "@kidz-learn/ui";
import { ActivityView } from "../../../web/src/components/ActivityView";

interface ActivityPreviewProps {
  categoryId: string;
  activity: Activity;
}

export function ActivityPreview({ categoryId, activity }: ActivityPreviewProps) {
  return (
    <div style={{ border: "1px solid #eadcc6", borderRadius: 20, overflow: "hidden" }}>
      <PhoneShell>
        <ActivityView
          categoryId={categoryId}
          activity={activity}
          assets={[]}
          onBack={() => {}}
          onCelebrate={() => {}}
        />
      </PhoneShell>
    </div>
  );
}
