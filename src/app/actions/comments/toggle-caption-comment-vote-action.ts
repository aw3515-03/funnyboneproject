"use server";

import { createClient } from "@/utils/supabase/server";

export async function toggleCaptionCommentVoteAction(commentId: string, voteValue: 1 | -1) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Login required to vote.");
  }

  const { data: existing } = await supabase
    .from("caption_comment_votes")
    .select("id, vote_value")
    .eq("comment_id", commentId)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (existing?.vote_value === voteValue) {
    const { error } = await supabase
      .from("caption_comment_votes")
      .delete()
      .eq("comment_id", commentId)
      .eq("profile_id", user.id);

    if (error) throw new Error(error.message || "Failed to remove vote.");
    return { voteValue: null };
  }

  await supabase
    .from("caption_comment_votes")
    .delete()
    .eq("comment_id", commentId)
    .eq("profile_id", user.id);

  const { error } = await supabase
    .from("caption_comment_votes")
    .insert({
      comment_id: commentId,
      profile_id: user.id,
      vote_value: voteValue,
      created_by_user_id: user.id,
      modified_by_user_id: user.id,
    });

  if (error) throw new Error(error.message || "Failed to save vote.");
  return { voteValue };
}
