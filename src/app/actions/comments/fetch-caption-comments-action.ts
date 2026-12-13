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
  first_name?: string | null;
  last_name?: string | null;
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
  if (comments.length === 0) return [] as CaptionCommentRecord[];

  const profileIds = [...new Set(comments.map((comment) => comment.profile_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, first_name, last_name")
    .in("id", profileIds);

  const profileById = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile]),
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let voteByComment = new Map<string, 1 | -1>();
  if (user) {
    const commentIds = comments.map((comment) => comment.id);
    const { data: votes } = await supabase
      .from("caption_comment_votes")
      .select("comment_id, vote_value")
      .eq("profile_id", user.id)
      .in("comment_id", commentIds);

    voteByComment = new Map(
      (votes ?? []).map((vote) => [vote.comment_id, vote.vote_value as 1 | -1]),
    );
  }

  return comments.map((comment) => {
    const profile = profileById.get(comment.profile_id);
    return {
      ...comment,
      first_name: profile?.first_name ?? null,
      last_name: profile?.last_name ?? null,
      vote_value: voteByComment.get(comment.id) ?? null,
    };
  }) as CaptionCommentRecord[];
}
