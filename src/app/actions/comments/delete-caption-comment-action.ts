"use server";

import { createClient } from "@/utils/supabase/server";

export async function deleteCaptionCommentAction(commentId: string) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Login required to delete a comment.");
  }

  const { data, error } = await supabase
    .from("caption_comments")
    .update({
      content: "[deleted]",
      modified_by_user_id: user.id,
      modified_datetime_utc: new Date().toISOString(),
    })
    .eq("id", commentId)
    .eq("profile_id", user.id)
    .select("id, content, parent_comment_id")
    .single();

  if (error) {
    throw new Error(error.message || "Failed to delete comment.");
  }

  return data;
}
