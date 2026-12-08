"use server";

import { createClient } from "@/utils/supabase/server";

export async function fetchCaptionCommentCountsAction(captionIds: string[]) {
  if (captionIds.length === 0) return {} as Record<string, number>;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("caption_comments")
    .select("caption_id")
    .in("caption_id", captionIds);

  if (error) {
    console.error("Failed to load caption comment counts:", error);
    return {} as Record<string, number>;
  }

  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.caption_id] = (counts[row.caption_id] ?? 0) + 1;
  }
  return counts;
}
