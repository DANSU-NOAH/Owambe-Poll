-- Owambe Polls: db/schema.sql
-- Run once in the group's Supabase SQL Editor.

create table polls (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  code text not null unique default substr(md5(random()::text), 1, 6),
  question text not null check (length(trim(question)) between 1 and 120),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

create table options (
  id bigint generated always as identity primary key,
  poll_id bigint not null references polls (id) on delete cascade,
  label text not null check (length(trim(label)) between 1 and 60),
  position int not null default 0,
  unique (id, poll_id)
);

create table votes (
  id bigint generated always as identity primary key,
  poll_id bigint not null references polls (id) on delete cascade,
  option_id bigint not null,
  voter_id uuid not null,
  created_at timestamptz not null default now(),
  foreign key (option_id, poll_id) references options (id, poll_id) on delete cascade,
  unique (poll_id, voter_id) -- one vote per browser per poll
);

create index polls_owner_id_created_at on polls (owner_id, created_at desc);
create index options_poll_id on options (poll_id);
create index votes_option_id on votes (option_id);

-- Results: a left join and count(v.id), so an option with no votes shows 0.
create view poll_results with (security_invoker = true) as
select o.poll_id, o.id as option_id, o.label, o.position, count(v.id)::int as votes
from options o
left join votes v on v.option_id = o.id
group by o.poll_id, o.id, o.label, o.position;

alter table polls enable row level security;
alter table options enable row level security;
alter table votes enable row level security;

grant select on polls, options, votes, poll_results to anon, authenticated;
grant insert, update, delete on polls to authenticated;
grant insert on options to authenticated;
grant insert on votes to anon, authenticated;

-- polls: anyone can read a poll; only its host can create, change or delete it
create policy "Anyone can see polls"
  on polls for select to anon, authenticated
  using (true);

create policy "Hosts create polls as themselves"
  on polls for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Hosts change their own polls"
  on polls for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Hosts delete their own polls"
  on polls for delete to authenticated
  using (owner_id = (select auth.uid()));

-- options: anyone can read; only the poll's host can add them
create policy "Anyone can see options"
  on options for select to anon, authenticated
  using (true);

create policy "Hosts add options to their own polls"
  on options for insert to authenticated
  with check (exists (
    select 1 from polls
    where polls.id = options.poll_id and polls.owner_id = (select auth.uid())
  ));

-- votes: anyone can read the counts; anyone can vote, but only while the poll is open
create policy "Anyone can see votes"
  on votes for select to anon, authenticated
  using (true);

create policy "Anyone can vote on an open poll"
  on votes for insert to anon, authenticated
  with check (exists (
    select 1 from polls
    where polls.id = votes.poll_id and polls.is_open
  ));

-- Live updates: send new votes to browsers that are watching
alter publication supabase_realtime add table votes;
