-- A custom instalment schedule for an individual student (agreed with an admin), e.g. £20 now, £30 on
-- 31 Dec, £50 on 31 Jan, £50 on 28 Feb. Null = the standard plan (£50 a month from the first payment).
-- Each entry: { "amount": pence, "due": "YYYY-MM-DD" }; entry 1 is paid at registration. Amounts must add
-- up to amount_due (checked when an admin sets it; src/plan.js reads it).
alter table public.registrants add column instalment_schedule jsonb
  check (instalment_schedule is null or (jsonb_typeof(instalment_schedule) = 'array' and jsonb_array_length(instalment_schedule) between 1 and 12));
