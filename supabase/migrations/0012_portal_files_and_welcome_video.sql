-- Student portal: uploaded session files (workbooks, summary notes, resource packs) and a welcome video.
--
-- Files live in a PRIVATE storage bucket. Admins upload from the dashboard; paid students can read them,
-- and the portal opens each one through a short-lived signed link, so a copied link stops working.
-- A session's `resources` entries can now be { label, file, kind } (a file in this bucket) as well as
-- { label, url } (an outside link).

insert into storage.buckets (id, name, public, file_size_limit)
values ('portal-files', 'portal-files', false, 52428800)   -- 50 MB per file
on conflict (id) do nothing;

create policy "portal files: admins manage" on storage.objects for all to authenticated
  using (bucket_id = 'portal-files' and (select private.is_admin()))
  with check (bucket_id = 'portal-files' and (select private.is_admin()));

create policy "portal files: students read" on storage.objects for select to authenticated
  using (bucket_id = 'portal-files' and (select private.is_student()));

-- Welcome video shown at the top of the portal home page (YouTube, Vimeo or a direct .mp4 link).
insert into public.settings (key, value) values ('welcome_video_url', '')
on conflict (key) do nothing;

-- Students get the welcome video alongside the Zoom details (settings itself stays admin-only).
drop function public.student_live_details();
create function public.student_live_details()
returns table (zoom_link text, zoom_passcode text, session_time text, welcome_video_url text)
language sql stable security definer
set search_path = ''
as $$
  select
    (select value from public.settings where key = 'zoom_link'),
    (select value from public.settings where key = 'zoom_passcode'),
    (select value from public.settings where key = 'session_time'),
    (select value from public.settings where key = 'welcome_video_url')
  where (select private.is_student());
$$;
revoke all on function public.student_live_details() from public, anon;
grant execute on function public.student_live_details() to authenticated;
