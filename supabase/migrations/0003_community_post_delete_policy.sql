-- The client's CommunityContext.removePost() had no matching RLS policy, so it
-- silently did nothing. Let authors delete their own community board posts.
create policy "authors can delete their own community post" on community_posts
  for delete using (auth.uid() = author_id);
