-- Optional WhatsApp group for bootcamp announcements. The invite link is set in Dashboard → Settings;
-- leave it empty to hide the "Join the WhatsApp group" card in the student portal.
insert into public.settings (key, value) values ('whatsapp_link', '')
on conflict (key) do nothing;

drop function public.student_live_details();
create function public.student_live_details()
returns table (zoom_link text, zoom_passcode text, session_time text, welcome_video_url text, new_features text, whatsapp_link text)
language sql stable security definer
set search_path = ''
as $$
  select
    (select value from public.settings where key = 'zoom_link'),
    (select value from public.settings where key = 'zoom_passcode'),
    (select value from public.settings where key = 'session_time'),
    (select value from public.settings where key = 'welcome_video_url'),
    (select value from public.settings where key = 'portal_new_features'),
    (select value from public.settings where key = 'whatsapp_link')
  where (select private.is_student());
$$;
revoke all on function public.student_live_details() from public, anon;
grant execute on function public.student_live_details() to authenticated;
