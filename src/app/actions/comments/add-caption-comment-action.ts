"use server";

import { createClient } from "@/utils/supabase/server";

export async function addCaptionCommentAction(captionId: string, content: string, parentCommentId: string | null = null) {
  const supabase = await createClient();
  const trimmed = content.trim();

  if (!trimmed) {
    throw new Error("Comment cannot be empty.");
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Login required to comment.");
  }

  const { data, error } = await supabase
    .from("caption_comments")
    .insert({
      caption_id: captionId,
      profile_id: user.id,
      content: trimmed,
      parent_comment_id: parentCommentId,
      created_by_user_id: user.id,
      modified_by_user_id: user.id,
    })
    .select("id, caption_id, profile_id, content, created_datetime_utc, created_by_user_id, parent_comment_id, like_count")
    .single();

  if (error) {
    throw new Error(error.message || "Failed to add comment.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name")
    .eq("id", user.id)
    .single();

  return {
    ...data,
    first_name: profile?.first_name ?? null,
    last_name: profile?.last_name ?? null,
  };
}
