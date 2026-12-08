"use server";

import { createClient } from "@/utils/supabase/server";

export type CaptionCommentRecord = {
  id: string;
  caption_id: string;
  profile_id: string;
  content: string;
  created_datetime_utc: string;
  created_by_user_id?: string | null;
  parent_comment_id?: string | null;
  like_count?: number | null;
  vote_value?: 1 | -1 | null;
};

export async function fetchCaptionCommentsAction(captionId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("caption_comments")
    .select("id, caption_id, profile_id, content, created_datetime_utc, created_by_user_id, parent_comment_id, like_count")
    .eq("caption_id", captionId);

  if (error) {
    console.error("Failed to load caption comments:", error);
    return [] as CaptionCommentRecord[];
  }

  const comments = (data ?? []) as Omit<CaptionCommentRecord, "vote_value">[];
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || comments.length === 0) {
    return comments as CaptionCommentRecord[];
  }

  const commentIds = comments.map((comment) => comment.id);
  const { data: votes } = await supabase
    .from("caption_comment_votes")
    .select("comment_id, vote_value")
    .eq("profile_id", user.id)
    .in("comment_id", commentIds);

  const voteByComment = new Map(
    (votes ?? []).map((vote) => [vote.comment_id, vote.vote_value as 1 | -1]),
  );

  return comments.map((comment) => ({
    ...comment,
    vote_value: voteByComment.get(comment.id) ?? null,
  })) as CaptionCommentRecord[];
}
