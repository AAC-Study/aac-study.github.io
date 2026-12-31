-- =====================================================================
-- Учебный сайт: люди, друзья, чаты, группы (этап 2).
-- Запускать ПОСЛЕ schema.sql, один раз, в Supabase → SQL Editor.
-- Скрипт можно запускать повторно: он пересоздаёт функции и политики.
--
-- Все правила проверяет сама база (RLS + триггеры + функции security definer),
-- поэтому из консоли браузера обойти их нельзя:
--   * заявки/дружба/блокировка/закреп — только через функции sc_*;
--   * личный чат — только между взаимными друзьями, без блокировки;
--   * группы: права участников, права админов, «пишут только админы»,
--     медленный режим, запрещённые слова, автоудаление (expires_at),
--     ограничение и бан (в том числе до даты), максимум 50 участников;
--   * фото/файлы чата лежат в закрытом бакете `chat`, читать могут только участники.
-- Ошибки приходят как текст 'sc_err_*' — сайт переводит их на язык пользователя.
-- =====================================================================

-- ---------- уровни (та же формула, что в js/store.js) ----------
create or replace function public.sc_level(p_xp int) returns int
language plpgsql immutable set search_path = public, pg_temp as $$
declare lvl int := 0; need int := 50; lft int := coalesce(p_xp, 0);
begin
  while lvl < 90 and lft >= need loop
    lft := lft - need; lvl := lvl + 1; need := 50 + 25 * lvl;
  end loop;
  return lvl;
end $$;

-- ---------- оформление: с какого уровня открывается стиль ----------
create table if not exists public.sc_style_levels (
  kind text not null check (kind in ('nick', 'bubble', 'bg')),
  id text not null,
  lvl int not null,
  primary key (kind, id)
);
-- рамки и титулы тоже открываются по уровню (проверка 28.12)
alter table public.sc_style_levels drop constraint if exists sc_style_levels_kind_check;
alter table public.sc_style_levels add constraint sc_style_levels_kind_check check (kind in ('nick', 'bubble', 'bg', 'frame', 'title'));
alter table public.sc_style_levels enable row level security;
drop policy if exists "styles: read" on public.sc_style_levels;
create policy "styles: read" on public.sc_style_levels for select to authenticated using (true);
-- держать в синхронизации с js/social.js (STYLES)
insert into public.sc_style_levels(kind, id, lvl) values
  ('nick','plain',0),('nick','accent',0),('nick','ocean',2),('nick','sunset',4),('nick','mint',6),
  ('nick','berry',8),('nick','royal',10),('nick','retro',13),('nick','ember',16),('nick','frost',20),
  ('nick','shimmer',10),('nick','aurora',15),('nick','glow',20),('nick','wave',25),('nick','neon',30),
  ('nick','rainbow',40),('nick','fire',50),('nick','galaxy',60),('nick','glitch',75),('nick','celestial',90),
  ('bubble','classic',0),('bubble','soft',0),('bubble','glass',2),('bubble','outline',4),('bubble','paper',6),
  ('bubble','mint',8),('bubble','sky',10),('bubble','rose',13),('bubble','midnight',16),('bubble','sunset',20),
  ('bubble','aurora',10),('bubble','shimmer',15),('bubble','neon',20),('bubble','prism',25),('bubble','stars',30),
  ('bubble','lava',40),('bubble','ocean',50),('bubble','holo',60),('bubble','ember',75),('bubble','cosmic',90),
  ('bg','plain',0),('bg','dots',0),('bg','grid',2),('bg','waves',4),('bg','dawn',6),
  ('bg','mint',8),('bg','night',10),('bg','paper',13),('bg','stripes',16),('bg','prism',20),
  ('bg','aurora',10),('bg','stars',15),('bg','bubbles',20),('bg','flow',25),('bg','rain',30),
  ('bg','snow',40),('bg','nebula',50),('bg','pulse',60),('bg','tide',75),('bg','petals',90),
  ('bg','pumpkin',3),('bg','xmas',5),('bg','bats',12),('bg','garland',14),('bg','ghosts',22),('bg','blizzard',26),
  -- держать в синхронизации с js/frames.js (unlockLevel) и js/titles.js (lvl)
  ('frame','none',0),('frame','classic',0),('frame','mint',2),('frame','sunset',5),('frame','pearls',8),('frame','ocean',12),
  ('frame','laurel',16),('frame','amethyst',20),('frame','sakura',25),('frame','starry',30),('frame','golden',40),('frame','aurora',10),
  ('frame','pulse',15),('frame','orbit',22),('frame','shimmer',28),('frame','neon',35),('frame','rainbow',45),('frame','flame',55),
  ('frame','galaxy',65),('frame','ripple',75),('frame','celestial',90),('frame','pumpkins',3),('frame','spiderweb',7),('frame','haunted',12),
  ('frame','jackolantern',18),('frame','candycane',4),('frame','holly',9),('frame','garland',14),('frame','snowfall',20),
  ('title','newbie',0),('title','curious',2),('title','solver',5),('title','nightcoder',8),('title','formula',12),('title','loops',16),
  ('title','sqlguru',20),('title','architect',25),('title','mentor',30),('title','binary',40),('title','legend',60),('title','immortal',90)
on conflict (kind, id) do update set lvl = excluded.lvl;

-- закрытый стиль, титул или рамку нельзя выбрать даже через консоль; имя и аватарка — тоже с проверкой (28.12).
-- Проверяем только новое значение: то, что уже сохранено, не трогаем.
create or replace function public.sc_check_prefs() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare r record; v text; need int; lvl int := public.sc_level(new.xp); api text;
begin
  if public.is_service() then return new; end if;   -- правка из Dashboard/SQL — без проверок «за человека» (круг 4)
  if new.prefs is distinct from old.prefs then
    for r in select * from (values ('nickStyle', 'nick'), ('bubbleStyle', 'bubble'), ('chatBg', 'bg'), ('title', 'title')) as x(k, kind) loop
      v := new.prefs ->> r.k;
      if v is not null and v is distinct from (old.prefs ->> r.k) then
        select s.lvl into need from public.sc_style_levels s where s.kind = r.kind and s.id = v;
        if need is null or need > lvl then raise exception 'sc_err_locked'; end if;
      end if;
    end loop;
  end if;
  if new.frame is distinct from old.frame then
    select s.lvl into need from public.sc_style_levels s where s.kind = 'frame' and s.id = new.frame;
    if need is null or need > lvl then raise exception 'sc_err_locked'; end if;
  end if;
  if new.name is distinct from old.name and char_length(new.name) > 64 then raise exception 'sc_err_bad_name'; end if;   -- до разбора букв (CW1)
  if new.name is distinct from old.name and public.has_bidi(new.name) then raise exception 'sc_err_bidi'; end if;   -- причина словами (CN1)
  if new.name is distinct from old.name and not public.name_chars_ok(new.name) then raise exception 'sc_err_name_letters'; end if;   -- круги 28 (BC3), 44 (K21)
  if new.name is distinct from old.name and (char_length(new.name) > 64 or not public.name_ok(new.name, new.id)) then raise exception 'sc_err_bad_name'; end if;
  -- 5 смен, дальше одна в 4.8 ч (~5 в сутки, K22). Имя из своей регистрации после выбора пароля (W4) — не смена, но только один раз (CN7)
  if new.name is distinct from old.name
     and not (new.name = (select btrim(u.raw_user_meta_data->>'name') from auth.users u where u.id = new.id)
              and public.quota_take(new.id, 'name_signup', 1, 1, interval '1000 years')) then
    perform public.sc_rate_take('name', 5, 17280);
  end if;
  -- аватарка — только свой файл в нашем бакете avatars (иначе чужая ссылка-счётчик или 50 МБ data:)
  if new.avatar_url is distinct from old.avatar_url and new.avatar_url is not null then
    api := (select value from public.app_secrets where key = 'api_url');   -- адрес проекта, его пишет setup.html
    if char_length(new.avatar_url) > 400
       or new.avatar_url !~ ('^https?://[^/?#]+/storage/v1/object/public/avatars/' || new.id::text || '/[A-Za-z0-9._-]{1,100}$')
       or coalesce(api, '') = '' or left(new.avatar_url, char_length(api) + 1) <> api || '/'   -- нет адреса — не пускаем (круг 2)
       or not exists(select 1 from storage.objects o where o.bucket_id = 'avatars'
                     and o.name = new.id::text || '/' || substring(new.avatar_url from '[^/]+$')
                     -- и это картинка до 200 КБ (копией из чата в avatars клали 10 МБ и PDF, круг 3)
                     and o.metadata->>'mimetype' in ('image/jpeg', 'image/png', 'image/webp')
                     and o.metadata->>'size' ~ '^[0-9]{1,9}$' and (o.metadata->>'size')::int <= 204800) then
      raise exception 'sc_err_generic';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists sc_profiles_prefs on public.profiles;
create trigger sc_profiles_prefs before update of prefs, frame, name, avatar_url on public.profiles
  for each row execute function public.sc_check_prefs();

-- =====================================================================
-- ДРУЗЬЯ
-- =====================================================================
create table if not exists public.friend_requests (
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id),
  check (from_id <> to_id)
);
create index if not exists friend_requests_to on public.friend_requests(to_id);

-- взаимная дружба: одна строка на пару, user_a < user_b
create table if not exists public.friendships (
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);
create index if not exists friendships_b on public.friendships(user_b);

-- личные отметки: закреп, блок, «удалён из друзей» — видит только владелец
create table if not exists public.user_marks (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  pinned boolean not null default false,
  blocked boolean not null default false,
  removed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner_id, target_id),
  check (owner_id <> target_id)
);

-- когда удалил из друзей: «вернуть» можно только сразу (10 минут), дальше — обычная заявка (проверка 28.12)
alter table public.user_marks add column if not exists removed_at timestamptz;
-- когда отклонил заявку этого человека: повторная заявка в течение 7 дней — без нового «непрочитанного» и пуша (круг 21, AQ2)
alter table public.user_marks add column if not exists declined_at timestamptz;
-- уже друзья — отметка «отклонил» не нужна (круг 22, AS1: до этого круга дружба её не снимала)
update public.user_marks m set declined_at = null where m.declined_at is not null and exists(select 1 from public.friendships f
  where f.user_a = least(m.owner_id, m.target_id) and f.user_b = greatest(m.owner_id, m.target_id));

create table if not exists public.sc_notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('request', 'accepted', 'added')),
  actor_id uuid references public.profiles(id) on delete cascade,
  chat_id uuid,
  seen boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists sc_notifications_user on public.sc_notifications(user_id, created_at desc);

alter table public.friend_requests enable row level security;
alter table public.friendships enable row level security;
alter table public.user_marks enable row level security;
alter table public.sc_notifications enable row level security;

drop policy if exists "requests: own" on public.friend_requests;
create policy "requests: own" on public.friend_requests for select to authenticated
  using ((from_id = auth.uid() or to_id = auth.uid()) and (select public.me_ok()));
drop policy if exists "friendships: own" on public.friendships;
create policy "friendships: own" on public.friendships for select to authenticated
  using (auth.uid() in (user_a, user_b) and (select public.me_ok()));
drop policy if exists "marks: own" on public.user_marks;
create policy "marks: own" on public.user_marks for select to authenticated using (owner_id = auth.uid() and (select public.me_ok()));
drop policy if exists "notif: own read" on public.sc_notifications;
create policy "notif: own read" on public.sc_notifications for select to authenticated using (user_id = auth.uid() and (select public.me_ok()));
-- менять и удалять уведомления напрямую нельзя: ни старый, ни новый сайт так не делает, «прочитано» — sc_notif_seen (круг 52, DA2)
drop policy if exists "notif: own seen" on public.sc_notifications;
drop policy if exists "notif: own delete" on public.sc_notifications;

-- писать напрямую нельзя: только функции ниже (security definer)
revoke insert, update, delete on public.friend_requests, public.friendships, public.user_marks from anon, authenticated;
revoke insert, update, delete on public.sc_notifications from anon, authenticated;
revoke all on public.sc_style_levels from anon;
revoke insert, update, delete on public.sc_style_levels from authenticated;

-- ---------- внутренние проверки ----------
create or replace function public.sc_are_friends(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.friendships where user_a = least(x, y) and user_b = greatest(x, y));
$$;
create or replace function public.sc_blocked_either(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.user_marks where blocked
    and ((owner_id = x and target_id = y) or (owner_id = y and target_id = x)));
$$;
create or replace function public.sc_mark(p_owner uuid, p_target uuid, p_field text, p_on boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.user_marks(owner_id, target_id) values (p_owner, p_target) on conflict do nothing;
  if p_field = 'pinned' then update public.user_marks set pinned = p_on, updated_at = now() where owner_id = p_owner and target_id = p_target;
  elsif p_field = 'blocked' then update public.user_marks set blocked = p_on, updated_at = now() where owner_id = p_owner and target_id = p_target;
  elsif p_field = 'removed' then update public.user_marks set removed = p_on, removed_at = case when p_on then now() end, updated_at = now() where owner_id = p_owner and target_id = p_target;
  end if;
end $$;
revoke execute on function public.sc_are_friends(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.sc_blocked_either(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.sc_mark(uuid, uuid, text, boolean) from public, anon, authenticated;

create or replace function public.sc_uid() returns uuid
language plpgsql stable set search_path = public, pg_temp as $$
begin
  if auth.uid() is null or not public.sess_ok() then raise exception 'sc_err_auth'; end if;   -- sess_ok: круг 13, AA2
  if exists(select 1 from public.profiles where id = auth.uid() and banned) then raise exception 'sc_err_banned'; end if;
  return auth.uid();
end $$;

-- ---------- заявки и дружба ----------
create or replace function public.sc_friend_accept(p_from uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  perform public.sc_rate_take('friend_op', 20, 2);   -- лёгкий предел частоты на любую запись (CZ4)
  delete from public.friend_requests where from_id = p_from and to_id = me;
  if not found then raise exception 'sc_err_no_request'; end if;
  delete from public.friend_requests where from_id = me and to_id = p_from;
  if public.sc_blocked_either(me, p_from) then raise exception 'sc_err_blocked'; end if;
  insert into public.friendships(user_a, user_b) values (least(me, p_from), greatest(me, p_from)) on conflict do nothing;
  -- дружба снимает и «отклонил»: иначе после будущего удаления из друзей настоящая заявка пришла бы тихо (круг 22, AS1)
  update public.user_marks set removed = false, declined_at = null where (owner_id = me and target_id = p_from) or (owner_id = p_from and target_id = me);
  update public.sc_notifications set seen = true where user_id = me and actor_id = p_from and kind = 'request';
  delete from public.sc_notifications where user_id = p_from and actor_id = me and kind = 'accepted';   -- одно на пару (DJ3)
  insert into public.sc_notifications(user_id, kind, actor_id) values (p_from, 'accepted', me);
  return 'friend';
end $$;

create or replace function public.sc_friend_request(p_to uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  if p_to = me then raise exception 'sc_err_self'; end if;
  if not exists(select 1 from public.profiles where id = p_to and confirmed) then raise exception 'sc_err_generic'; end if;
  if public.sc_blocked_either(me, p_to) then raise exception 'sc_err_blocked'; end if;
  if public.sc_are_friends(me, p_to) then return 'friend'; end if;
  -- 10 заявок подряд, дальше 1 в минуту; админ сайта (учитель собирает класс) — 60 подряд, дальше 1 в 5 с (DD3)
  if public.is_admin() then perform public.sc_rate_take('friend', 60, 5); else perform public.sc_rate_take('friend', 10, 60); end if;
  if exists(select 1 from public.friend_requests where from_id = p_to and to_id = me) then
    return public.sc_friend_accept(p_to);   -- встречная заявка = дружба
  end if;
  insert into public.friend_requests(from_id, to_id) values (me, p_to) on conflict do nothing;
  if found and not exists(select 1 from public.user_marks where owner_id = p_to and target_id = me
                          and declined_at > now() - interval '7 days') then
    delete from public.sc_notifications where user_id = p_to and actor_id = me and kind = 'request';
    insert into public.sc_notifications(user_id, kind, actor_id) values (p_to, 'request', me);
  end if;
  return 'outgoing';
end $$;

create or replace function public.sc_friend_cancel(p_to uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  perform public.sc_rate_take('friend_op', 20, 2);   -- лёгкий предел частоты на любую запись (CZ4)
  delete from public.friend_requests where from_id = me and to_id = p_to;
  delete from public.sc_notifications where user_id = p_to and actor_id = me and kind = 'request';
  return 'none';
end $$;

create or replace function public.sc_friend_decline(p_from uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  perform public.sc_rate_take('friend_op', 20, 2);   -- лёгкий предел частоты на любую запись (CZ4)
  delete from public.friend_requests where from_id = p_from and to_id = me;
  if found then
    insert into public.user_marks(owner_id, target_id, declined_at) values (me, p_from, now())
      on conflict (owner_id, target_id) do update set declined_at = now();
  end if;
  update public.sc_notifications set seen = true where user_id = me and actor_id = p_from and kind = 'request';
  return 'none';
end $$;

create or replace function public.sc_friend_remove(p_other uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  perform public.sc_rate_take('friend_op', 20, 2);   -- лёгкий предел частоты на любую запись (CZ4)
  delete from public.friendships where user_a = least(me, p_other) and user_b = greatest(me, p_other);
  if found then perform public.sc_mark(me, p_other, 'removed', true); end if;
  return 'removed';
end $$;

create or replace function public.sc_friend_restore(p_other uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  perform public.sc_rate_take('friend_op', 20, 2);   -- лёгкий предел частоты на любую запись (CZ4)
  if not exists(select 1 from public.user_marks where owner_id = me and target_id = p_other and removed) then
    raise exception 'sc_err_generic';
  end if;
  -- позже 10 минут без согласия второго нельзя: сайт тогда сам шлёт заявку
  if not exists(select 1 from public.user_marks where owner_id = me and target_id = p_other and removed_at > now() - interval '10 minutes') then
    raise exception 'sc_err_restore_late';
  end if;
  if public.sc_blocked_either(me, p_other) then raise exception 'sc_err_blocked'; end if;
  -- второй после удаления отклонил заявку — вернуть без его согласия нельзя: сайт шлёт обычную заявку (круг 44, CP2)
  if exists(select 1 from public.user_marks d join public.user_marks r on r.owner_id = me and r.target_id = p_other
            where d.owner_id = p_other and d.target_id = me and d.declined_at >= r.removed_at) then
    raise exception 'sc_err_restore_late';
  end if;
  insert into public.friendships(user_a, user_b) values (least(me, p_other), greatest(me, p_other)) on conflict do nothing;
  perform public.sc_mark(me, p_other, 'removed', false);
  update public.user_marks set declined_at = null where (owner_id = me and target_id = p_other) or (owner_id = p_other and target_id = me);
  -- снова друзья: старые заявки и их красные точки больше не нужны
  delete from public.friend_requests where (from_id = me and to_id = p_other) or (from_id = p_other and to_id = me);
  update public.sc_notifications set seen = true where kind = 'request' and ((user_id = me and actor_id = p_other) or (user_id = p_other and actor_id = me));
  return 'friend';
end $$;

-- общая проверка «такой человек есть»: пустой или несуществующий id — понятный отказ, а не сырая ошибка базы (круг 26, K4)
create or replace function public.sc_need_user(p uuid) returns void
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if p is null or not exists(select 1 from public.profiles where id = p) then raise exception 'sc_err_no_user'; end if;
end $$;
revoke execute on function public.sc_need_user(uuid) from public, anon, authenticated;

create or replace function public.sc_block(p_other uuid, p_on boolean) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  if p_other = me then raise exception 'sc_err_self'; end if;
  perform public.sc_rate_take('mark', 20, 2);   -- CZ4
  perform public.sc_need_user(p_other);
  perform public.sc_mark(me, p_other, 'blocked', coalesce(p_on, true));
  if coalesce(p_on, true) then
    delete from public.friend_requests where (from_id = me and to_id = p_other) or (from_id = p_other and to_id = me);
    delete from public.sc_notifications where user_id = me and actor_id = p_other and kind = 'request';
  end if;
  return case when coalesce(p_on, true) then 'blocked' else 'none' end;
end $$;

create or replace function public.sc_pin_user(p_other uuid, p_on boolean) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  if p_other = me then raise exception 'sc_err_self'; end if;
  perform public.sc_rate_take('mark', 20, 2);   -- CZ4
  perform public.sc_need_user(p_other);
  perform public.sc_mark(me, p_other, 'pinned', coalesce(p_on, true));
  return 'ok';
end $$;

-- публичная статистика профиля: только числа, ничего личного
create or replace function public.sc_public_stats(p_user uuid) returns json
language sql stable security definer set search_path = public, pg_temp as $$
  select json_build_object(
    'read', (select count(*) from public.progress where user_id = p_user and key like 'read:%'),
    'solved', (select count(*) from public.progress where user_id = p_user and key like 'solve:%'),
    'friends', (select count(*) from public.friendships where p_user in (user_a, user_b)))
  where public.me_ok() and not public.sc_blocked_either(auth.uid(), p_user);
$$;

-- =====================================================================
-- ЧАТЫ
-- =====================================================================
create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  direct_key text unique,
  title text check (title is null or char_length(title) between 1 and 64),
  about text check (about is null or char_length(about) <= 300),
  bg text,
  owner_id uuid references public.profiles(id) on delete set null,
  pinned_msg_id bigint,
  -- что могут обычные участники (как в Telegram)
  p_text boolean not null default true,
  p_photos boolean not null default true,
  p_files boolean not null default true,
  p_stickers boolean not null default true,
  p_links boolean not null default true,
  p_reactions boolean not null default true,
  p_add boolean not null default true,
  p_pin boolean not null default true,
  p_info boolean not null default false,
  -- настройки группы
  only_admins boolean not null default false,
  slow_sec int not null default 0 check (slow_sec between 0 and 86400),
  autodel_sec int not null default 0 check (autodel_sec between 0 and 31622400),
  autodel_scope text not null default 'all' check (autodel_scope in ('all', 'except_admins')),
  banned_words text[] not null default '{}' check (cardinality(banned_words) <= 200),
  created_at timestamptz not null default now(),
  last_msg_at timestamptz not null default now()
);

-- 'support' — личная переписка пользователя с админами сайта («Сообщить о проблеме»), без дружбы
alter table public.chats drop constraint if exists chats_kind_check;
alter table public.chats add constraint chats_kind_check check (kind in ('direct', 'group', 'support'));

create table if not exists public.chat_members (
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  -- права админа
  r_info boolean not null default false,
  r_delete boolean not null default false,
  r_ban boolean not null default false,
  r_add boolean not null default false,
  r_pin boolean not null default false,
  r_promote boolean not null default false,
  promoted_by uuid,
  restricted_until timestamptz,          -- может читать, но не писать (до даты; 'infinity' = навсегда)
  last_read_at timestamptz not null default now(),
  last_sent_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key (chat_id, user_id)
);
create index if not exists chat_members_user on public.chat_members(user_id);
-- «без уведомлений»: свой переключатель у каждого участника чата
alter table public.chat_members add column if not exists muted boolean not null default false;
-- «я сейчас в этом чате» (умный пуш): ставится раз в 15 с, снимается при выходе из чата
alter table public.chat_members add column if not exists here_at timestamptz;
-- «прочитал» и «я в чате» — здесь (закрыто), у всех одинаково: строка участника (её читают все в чате) этих времён
-- больше не двигает ни у кого, иначе «стоит только у двоих» выдавало блок (круги 28–29, BD4, BE3). Сайт берёт их через sc_read_state.
create table if not exists public.chat_reads (
  chat_id uuid not null,
  user_id uuid not null,
  last_read_at timestamptz,
  here_at timestamptz,
  primary key (chat_id, user_id),
  foreign key (chat_id, user_id) references public.chat_members(chat_id, user_id) on delete cascade
);
alter table public.chat_reads enable row level security;
revoke all on public.chat_reads from anon, authenticated;
-- «без звука» и «когда писал» — тоже здесь: строку участника читают все в чате (кто кого выключил, круг 30, BH1)
alter table public.chat_reads add column if not exists muted boolean not null default false;
alter table public.chat_reads add column if not exists last_sent_at timestamptz;
-- перенос старого: прочтение до этих правок (позже вступления — иначе вступление считалось прочтением, BH2), звук, отправка.
-- Повтор безопасен: в строке участника они больше не меняются, а здесь берётся большее
insert into public.chat_reads(chat_id, user_id, last_read_at, muted, last_sent_at)
  select k.chat_id, k.user_id, case when k.last_read_at > k.joined_at then k.last_read_at end, k.muted, k.last_sent_at
  from public.chat_members k where k.last_read_at > k.joined_at or k.muted or k.last_sent_at is not null
on conflict (chat_id, user_id) do update set last_read_at = greatest(chat_reads.last_read_at, excluded.last_read_at),
  muted = chat_reads.muted or excluded.muted, last_sent_at = greatest(chat_reads.last_sent_at, excluded.last_sent_at);
-- когда человек последний раз писал в группу — для медленного режима; строка переживает выход/исключение
-- (chat_reads уходит вместе с участником), иначе «выйти и вернуться» обнуляло таймер (BX2)
create table if not exists public.chat_sent (
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  at timestamptz not null,
  primary key (chat_id, user_id)
);
alter table public.chat_sent enable row level security;
revoke all on public.chat_sent from anon, authenticated;
insert into public.chat_sent(chat_id, user_id, at)
  select r.chat_id, r.user_id, r.last_sent_at from public.chat_reads r join public.chats c on c.id = r.chat_id and c.kind = 'group'
  where r.last_sent_at is not null
  on conflict (chat_id, user_id) do update set at = greatest(chat_sent.at, excluded.at);
delete from public.chat_sent x using public.chats c where c.id = x.chat_id and c.kind <> 'group';   -- только группы, как пишет сайт (BZ1)
-- своё время видно себе (политика — ниже, у остальных): сайт показывает обратный отсчёт медленного режима и после перезагрузки
grant select on public.chat_sent to authenticated;
-- и старое «я в чате» (here_at) — его тоже видели все (круг 31, BI6)
update public.chat_members set muted = false, last_sent_at = null, here_at = null where muted or last_sent_at is not null or here_at is not null;
drop function if exists public.sc_hide_reads(uuid, uuid);
-- ограниченный админ (мог остаться после круга 3): ограничение главнее — снова участник, как после «ограничить» (круг 4)
update public.chat_members set role = 'member', promoted_by = null,
  r_info = false, r_delete = false, r_ban = false, r_add = false, r_pin = false, r_promote = false
  where role = 'admin' and restricted_until is not null and restricted_until > now();

-- запрет писать — отдельно от участия, как бан: «выйти и вернуться», «выгнать и добавить» его не снимали (круг 26, K5).
-- chat_members.restricted_until — копия (её читают сайт и все проверки); триггер ниже держит их вместе.
create table if not exists public.chat_restrictions (
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  until timestamptz not null,
  primary key (chat_id, user_id)
);
alter table public.chat_restrictions enable row level security;
revoke all on public.chat_restrictions from anon, authenticated;
insert into public.chat_restrictions(chat_id, user_id, until)
  select chat_id, user_id, restricted_until from public.chat_members where restricted_until is not null and restricted_until > now()
  on conflict do nothing;
create or replace function public.sc_members_restr() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then   -- вернулся в группу — запрет снова с ним
    new.restricted_until := (select r.until from public.chat_restrictions r where r.chat_id = new.chat_id and r.user_id = new.user_id and r.until > now());
  elsif new.restricted_until is distinct from old.restricted_until then   -- поменяли (функцией сайта или в Dashboard) — туда же
    if new.restricted_until is null then delete from public.chat_restrictions where chat_id = new.chat_id and user_id = new.user_id;
    else insert into public.chat_restrictions(chat_id, user_id, until) values (new.chat_id, new.user_id, new.restricted_until)
           on conflict (chat_id, user_id) do update set until = excluded.until;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists sc_members_restr on public.chat_members;
create trigger sc_members_restr before insert or update on public.chat_members for each row execute function public.sc_members_restr();

create table if not exists public.chat_bans (
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  until timestamptz,                     -- null = навсегда
  by_id uuid,
  created_at timestamptz not null default now(),
  primary key (chat_id, user_id)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.chats(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null default auth.uid(),
  kind text not null default 'text' check (kind in ('text', 'photo', 'file', 'sticker', 'system')),
  body text check (body is null or char_length(body) <= 4000),
  media_path text,
  file_name text check (file_name is null or char_length(file_name) <= 200),
  file_size int,
  reply_to bigint references public.messages(id) on delete set null,
  deleted boolean not null default false,
  edited_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- id сообщения от браузера: «Отправить ещё раз» после потерянного ответа не создаёт второе (круг 23, AV1).
-- Тип uuid — ничего другого туда не положить. Сразу после таблицы, до индексов: без повышения блокировки.
alter table public.messages add column if not exists client_id uuid;
create index if not exists messages_chat_id on public.messages(chat_id, id);
create index if not exists messages_chat_upd on public.messages(chat_id, updated_at);
create index if not exists messages_expires on public.messages(expires_at) where expires_at is not null;
create index if not exists messages_sender_at on public.messages(sender_id, created_at);   -- суточный лимит
-- уборка файлов. hash, не btree: в старых строках media_path бывал длиннее 2,7 КБ — btree на таком падал и setup останавливался (круг 5)
do $i$ begin
  if exists(select 1 from pg_indexes where schemaname = 'public' and indexname = 'messages_media' and indexdef not like '%USING hash%') then
    drop index public.messages_media;
  end if;
end $i$;
create index if not exists messages_media on public.messages using hash (media_path) where media_path is not null;
create unique index if not exists messages_client_id on public.messages(sender_id, client_id) where client_id is not null;
-- путь файла чата одноразовый навсегда (BS1): занятые пути — в закрытой таблице, строки не удаляются (их мало).
-- После удаления сообщения (media_path = null) тот же путь не загрузить и не отправить снова, двух сообщений с одним путём нет.
-- Ключ — md5 пути: старые пути бывали длиннее 2,7 КБ (btree на таком падал, круг 5)
create table if not exists public.chat_paths (h uuid primary key, path text not null, chat_id uuid, user_id uuid, at timestamptz not null default now());
alter table public.chat_paths enable row level security;   -- без политик: снаружи не видно
revoke all on public.chat_paths from anon, authenticated;
insert into public.chat_paths(h, path, chat_id, user_id, at)
  select distinct on (md5(m.media_path)) md5(m.media_path)::uuid, m.media_path, m.chat_id, m.sender_id, m.created_at
  from public.messages m where m.media_path is not null order by md5(m.media_path), m.id
  on conflict (h) do nothing;

create table if not exists public.reactions (
  message_id bigint not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 16),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id)       -- одна реакция от человека на сообщение
);
-- индексы под внешние ключи (CO2): без них удаление сообщения, группы или аккаунта проходило всю таблицу на каждую строку
-- (группа на 20 тыс. сообщений не укладывалась в 5 с)
create index if not exists messages_reply_to on public.messages(reply_to) where reply_to is not null;
create index if not exists reactions_user on public.reactions(user_id);
create index if not exists chats_owner on public.chats(owner_id) where owner_id is not null;
create index if not exists chat_bans_user on public.chat_bans(user_id);
create index if not exists chat_restrictions_user on public.chat_restrictions(user_id);
create index if not exists chat_sent_user on public.chat_sent(user_id);
create index if not exists user_marks_target on public.user_marks(target_id);
create index if not exists sc_notifications_actor on public.sc_notifications(actor_id) where actor_id is not null;
-- «добавил в группу» уходит вместе с группой (DJ3): один раз убираем оставшиеся от удалённых групп, дальше — каскад
create index if not exists sc_notifications_chat on public.sc_notifications(chat_id) where chat_id is not null;
do $t$ begin
  if not exists(select 1 from pg_constraint where conname = 'sc_notifications_chat_fk') then
    alter table public.sc_notifications add constraint sc_notifications_chat_fk foreign key (chat_id) references public.chats(id) on delete cascade not valid;
    delete from public.sc_notifications n where n.chat_id is not null and not exists(select 1 from public.chats c where c.id = n.chat_id);
    alter table public.sc_notifications validate constraint sc_notifications_chat_fk;
  end if;
end $t$;
-- «принял заявку» — одно на пару: после каждого «удалить — снова дружить» копилось ещё одно (DJ3)
delete from public.sc_notifications a using public.sc_notifications b
  where a.kind = 'accepted' and b.kind = 'accepted' and a.user_id = b.user_id and a.actor_id = b.actor_id and a.id < b.id;

alter table public.chats enable row level security;
alter table public.chat_members enable row level security;
alter table public.chat_bans enable row level security;
alter table public.messages enable row level security;
alter table public.reactions enable row level security;

-- ---------- помощники для политик (security definer, без рекурсии RLS) ----------
create or replace function public.sc_is_member(p_chat uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.chat_members where chat_id = p_chat and user_id = auth.uid())
     and not exists(select 1 from public.profiles where id = auth.uid() and banned) and public.sess_ok();
$$;
-- мои чаты одним списком, с той же проверкой, что sc_is_member: политика берёт его раз на запрос (хеш), а не функцию
-- на каждую строку — список бакета chat на 20 тыс. файлов шёл ~2 с и при 30 сразу клал Storage всем (CT1)
create or replace function public.sc_my_chat_ids() returns setof uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select k.chat_id from public.chat_members k
   where k.user_id = auth.uid() and not exists(select 1 from public.profiles where id = auth.uid() and banned) and public.sess_ok();
$$;
create or replace function public.sc_try_uuid(p text) returns uuid
language plpgsql immutable as $$
begin return p::uuid; exception when others then return null; end $$;
create or replace function public.sc_msg_chat(p_msg bigint) returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  -- только для своих чатов: чужой не узнает, в каком чате сообщение (проверка безопасности 03.11)
  select m.chat_id from public.messages m where m.id = p_msg and (m.expires_at is null or m.expires_at > now())
    and exists(select 1 from public.chat_members k where k.chat_id = m.chat_id and k.user_id = auth.uid());
$$;
-- не участник — всегда сначала «не участник», до любых других проверок: чужой не отличит настоящую группу от случайного id (BN3)
create or replace function public.sc_need_member(p_chat uuid) returns void
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not exists(select 1 from public.chat_members where chat_id = p_chat and user_id = auth.uid()) then raise exception 'sc_err_not_member'; end if;
end $$;
-- запрещённые слова (круг 44, CM1): целым словом — по границам букв/цифр (и целым словом без знаков внутри: «пло-хое»);
-- запись не из букв («п***р», эмодзи) — целым куском между пробелами. Сравниваем «на вид»: NFKD, без надстрочных и невидимых,
-- строчные, похожие латинские/кириллические/греческие буквы и конечные формы иврита — одни. Тот же код — js/social.js (ban-rule; тест сверяет)
-- не длиннее 4000 знаков (больше сайт не пишет): длинный ввод не держит процессор (CW1)
create or replace function public.sc_ban_fold(p text) returns text
language sql immutable set search_path = public, pg_temp as $$
  select translate(lower(regexp_replace(normalize(left(coalesce(p, ''), 4000), nfkd), '[\u0300-\u036f\u0483-\u0489\u0591-\u05c7\u0610-\u061a\u061c\u064b-\u065f\u0670\u06d6-\u06ed\u00ad\u034f\u115f\u1160\u17b4\u17b5\u180b-\u180f\u1ab0-\u1aff\u1dc0-\u1dff\u200b-\u200f\u202a-\u202e\u2060-\u206f\u20d0-\u20ff\u3164\ufe00-\ufe0f\ufe20-\ufe2f\ufeff\uffa0\u0640\U0001F3FB-\U0001F3FF]', '', 'g')),
    'авекмнопрстухѕіјӏԁԛԝүһгьαβεηικμνορτυχωςϲζךםןףץıłøđħŀɑɡ∗﹡＊✱✲✳⁎', 'abekmhonpctyxsijldqwyhrbabenikuvoptuxwσczכמנפצilodhlag*******');
$$;
-- запись списка «на вид» — один раз, когда список сохраняют (CM3): не больше 80 знаков, иначе одна запись из ﷺ — сотни мс на сообщение
create or replace function public.sc_ban_entries(p text[]) returns text[]
language sql immutable set search_path = public, pg_temp as $$
  select coalesce(array_agg(e order by o) filter (where e <> ''), '{}') from unnest(coalesce(p, '{}')) with ordinality t(w, o),
    lateral (select rtrim(left(btrim(regexp_replace(public.sc_ban_fold(w), '[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+', ' ', 'g'), ' '), 80), ' ') e) k;
$$;
-- materialized: формы текста — один раз, а не на каждую из 200 записей (4000 знаков < 50 мс)
create or replace function public.sc_has_banned_f(p_fold text[], p_text text) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  with f as materialized (select btrim(regexp_replace(public.sc_ban_fold(p_text), '[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+', ' ', 'g'), ' ') t),
  v as materialized (select ' ' || btrim(regexp_replace(t, '[^0-9A-Za-z\u00b5\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f\u0386\u0388-\u03f5\u03f7-\u0481\u048a-\u052f\u0531-\u0587\u05d0-\u05ea\u05ef-\u05f2\u0620-\u064a\u0660-\u0669\u066e-\u06d3\u06f0-\u06fc\u10a0-\u10ff\u1200-\u135a\u1e00-\u1fff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+', ' ', 'g'), ' ') || ' ' a,
               ' ' || btrim(regexp_replace(regexp_replace(t, '[^0-9A-Za-z\u00b5\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f\u0386\u0388-\u03f5\u03f7-\u0481\u048a-\u052f\u0531-\u0587\u05d0-\u05ea\u05ef-\u05f2\u0620-\u064a\u0660-\u0669\u066e-\u06d3\u06f0-\u06fc\u10a0-\u10ff\u1200-\u135a\u1e00-\u1fff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af ]+', '', 'g'), ' +', ' ', 'g'), ' ') || ' ' b,
               ' ' || t || ' ' c0,
               ' ' || regexp_replace(regexp_replace(t, '(^| )[(\[«„“‘"'']+', '\1', 'g'), '[.,!?;:)\]»”’"'']+(?= |$)', '', 'g') || ' ' c from f)
  select p_text is not null and exists(
    select 1 from v, unnest(coalesce(p_fold, '{}')) k(e)
    where k.e <> '' and case when k.e ~ '^[0-9A-Za-z\u00b5\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f\u0386\u0388-\u03f5\u03f7-\u0481\u048a-\u052f\u0531-\u0587\u05d0-\u05ea\u05ef-\u05f2\u0620-\u064a\u0660-\u0669\u066e-\u06d3\u06f0-\u06fc\u10a0-\u10ff\u1200-\u135a\u1e00-\u1fff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af ]+$' then position(' ' || k.e || ' ' in v.a) > 0 or position(' ' || k.e || ' ' in v.b) > 0
                             else position(' ' || k.e || ' ' in v.c) > 0 or position(' ' || k.e || ' ' in v.c0) > 0 end);
$$;
create or replace function public.sc_has_banned(p_words text[], p_text text) returns boolean
language sql immutable set search_path = public, pg_temp as $$ select public.sc_has_banned_f(public.sc_ban_entries(p_words), p_text) $$;
-- готовый список «на вид» — в строке чата: пишет только этот триггер (CM3)
alter table public.chats add column if not exists banned_fold text[] not null default '{}';
create or replace function public.sc_chats_ban_fold() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin new.banned_fold := public.sc_ban_entries(new.banned_words); return new; end $$;
drop trigger if exists sc_chats_ban_fold on public.chats;
create trigger sc_chats_ban_fold before insert or update of banned_words on public.chats for each row execute function public.sc_chats_ban_fold();
update public.chats set banned_fold = public.sc_ban_entries(banned_words) where banned_fold is distinct from public.sc_ban_entries(banned_words);
-- ссылка — ровно то, что чат делает кликабельным (круг 44, CK1): http(s):// где угодно, www. — не после буквы или цифры;
-- до пробела (как \s в JS) или < > " ', без точки, запятой, скобки… в конце. Текст — как есть, без приведения:
-- «example.com» без www — просто текст. Тот же шаблон — в js/social.js (LINK_RE; тест social.db сверяет)
create or replace function public.sc_has_link(p_text text) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  select coalesce(left(p_text, 4000) ~ '(^|[^A-Za-z0-9_])[wW][wW][wW]\.[^\u0009-\u000d\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff<>\"'']*[^\u0009-\u000d\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff<>\"''.,!?;:)\]]|[hH][tT][tT][pP][sS]?://[^\u0009-\u000d\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff<>\"'']*[^\u0009-\u000d\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff<>\"''.,!?;:)\]]', false);
$$;
drop function if exists public.sc_link_norm(text);
-- может ли пользователь загружать фото/файлы в этот чат (политика бакета)
-- Быстрая проверка. Storage проверяет права в отдельной транзакции, которую откатывает, поэтому очередь здесь
-- не помогает: точный подсчёт одновременных загрузок — в триггере storage_quota ниже (проверка 28.12, круг 2).
-- автор чата поддержки ещё есть (он в участниках; в старых строках owner_id пуст — сверяем по direct_key)
create or replace function public.sc_support_alive(c public.chats) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.chat_members k where k.chat_id = c.id and c.direct_key = 'support:' || k.user_id::text);
$$;
revoke execute on function public.sc_support_alive(public.chats) from public, anon, authenticated;
-- права на файл в чате у p_user — и для проверки браузера, и для самой записи Storage (она без пользователя, круг 30, BG1)
create or replace function public.sc_upload_rights(p_chat uuid, p_user uuid) returns void
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare c public.chats; m public.chat_members; me uuid := p_user; other uuid;
begin
  if exists(select 1 from public.profiles where id = me and banned) then raise exception 'sc_err_banned' using errcode = '42501'; end if;
  select * into c from public.chats where id = p_chat;
  select * into m from public.chat_members where chat_id = p_chat and user_id = me;
  if c.id is null or m.user_id is null then raise exception 'sc_err_not_member' using errcode = '42501'; end if;
  -- личный чат — как для сообщения: только с другом и без блокировки (после «заблокировать» файлы шли дальше, круг 9)
  if c.kind = 'direct' then
    select user_id into other from public.chat_members where chat_id = c.id and user_id <> me limit 1;
    if other is null or not public.sc_are_friends(me, other) then raise exception 'sc_err_not_friends' using errcode = '42501'; end if;
    if public.sc_blocked_either(me, other) then raise exception 'sc_err_blocked' using errcode = '42501'; end if;
  elsif c.kind = 'support' and not public.sc_support_alive(c) then
    raise exception 'sc_err_no_user' using errcode = '42501';   -- DJ1
  elsif c.kind = 'group' and m.role not in ('owner', 'admin') then
    if c.only_admins then raise exception 'sc_err_only_admins' using errcode = '42501'; end if;
    if m.restricted_until is not null and m.restricted_until > now() then raise exception 'sc_err_restricted' using errcode = '42501'; end if;
    if not (c.p_photos or c.p_files) then raise exception 'sc_err_no_rights' using errcode = '42501'; end if;
  elsif c.kind not in ('support', 'group') then
    raise exception 'sc_err_no_rights' using errcode = '42501';
  end if;
end $$;
revoke execute on function public.sc_upload_rights(uuid, uuid) from public, anon, authenticated;
-- в 300 МБ считаются только файлы чатов, где человек ещё участник: из остальных их не удалить (BR2), они лежат как улика (BS2)
create or replace function public.sc_file_counts(p_name text, p_user uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.chat_members k where k.chat_id = public.sc_try_uuid((storage.foldername(p_name))[1]) and k.user_id = p_user);
$$;
create or replace function public.sc_can_upload(p_chat uuid) returns boolean
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare me uuid := auth.uid();
begin
  if me is null or not public.sess_ok() or not public.sc_upload_route_ok() then return false; end if;
  -- отказ — своим кодом (42501: Storage отдаёт текст сайту), а не общим «нарушает RLS»: сайт покажет настоящую причину (круг 26, K7)
  if not public.me_ok() then raise exception 'sc_err_banned' using errcode = '42501'; end if;
  perform public.sc_upload_rights(p_chat, me);
  -- защита от спама файлами (04.11): не больше 60 файлов в час и ~300 МБ всего от одного человека
  if (select count(*) from storage.objects o where o.bucket_id = 'chat'
        and (storage.foldername(o.name))[2] = me::text and o.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'sc_err_upload_rate' using errcode = '42501';
  end if;
  if (select coalesce(sum(case when o.metadata->>'size' ~ '^[0-9]{1,15}$' then (o.metadata->>'size')::bigint else 0 end), 0)
        from storage.objects o where o.bucket_id = 'chat' and (storage.foldername(o.name))[2] = me::text
          and public.sc_file_counts(o.name, me)) >= 300000000 then
    raise exception 'sc_err_upload_full' using errcode = '42501';
  end if;
  return true;
end $$;
-- права в группе: 'info' | 'settings' | 'delete' | 'ban' | 'add' | 'pin' | 'promote'
create or replace function public.sc_can(p_chat uuid, p_user uuid, p_what text) returns boolean
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare c public.chats; m public.chat_members;
begin
  select * into c from public.chats where id = p_chat;
  select * into m from public.chat_members where chat_id = p_chat and user_id = p_user;
  if c.id is null or m.user_id is null then return false; end if;
  if c.kind = 'direct' then return p_what = 'pin'; end if;
  -- поддержка: удалять (сообщения и их файлы) может админ сайта — иначе спам туда не убрать (DJ1); замков не берёт
  if c.kind = 'support' then return p_what = 'delete' and exists(select 1 from public.profiles where id = p_user and role = 'admin'); end if;
  if m.role = 'owner' then return true; end if;
  if m.role = 'admin' then
    -- админ может всё, что могут обычные участники, плюс свои права
    return case p_what when 'info' then m.r_info or c.p_info when 'settings' then m.r_ban when 'delete' then m.r_delete
      when 'ban' then m.r_ban when 'add' then m.r_add or c.p_add when 'pin' then m.r_pin or c.p_pin
      when 'promote' then m.r_promote else false end;
  end if;
  if m.restricted_until is not null and m.restricted_until > now() then return false; end if;
  return case p_what when 'info' then c.p_info when 'add' then c.p_add when 'pin' then c.p_pin else false end;
end $$;
revoke execute on function public.sc_can(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.sc_msg_chat(bigint) from public, anon;
revoke execute on function public.sc_can_upload(uuid) from public, anon;
revoke execute on function public.sc_is_member(uuid) from public, anon;
revoke execute on function public.sc_my_chat_ids() from public, anon;

-- ---------- политики ----------
drop policy if exists "chats: members read" on public.chats;
create policy "chats: members read" on public.chats for select to authenticated using (id in (select public.sc_my_chat_ids()));   -- CT1
drop policy if exists "members: members read" on public.chat_members;
create policy "members: members read" on public.chat_members for select to authenticated
  using (chat_id in (select public.sc_my_chat_ids()));   -- = sc_is_member(chat_id), но раз на запрос (CT1)
drop policy if exists "chat_sent: own read" on public.chat_sent;
create policy "chat_sent: own read" on public.chat_sent for select to authenticated
  using (user_id = auth.uid() and chat_id in (select public.sc_my_chat_ids()));   -- вышел или выгнали — не видно (CA3); раз на запрос (CT1)
drop policy if exists "bans: members read" on public.chat_bans;
-- список банов (и кто забанил) — только тем, кто может банить: сайт показывает его только им (круг 30, BH1)
create or replace function public.sc_can_ban_here(p_chat uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.me_ok() and public.sc_can(p_chat, auth.uid(), 'ban');
$$;
revoke execute on function public.sc_can_ban_here(uuid) from public, anon;
drop policy if exists "bans: ban admins read" on public.chat_bans;
create policy "bans: ban admins read" on public.chat_bans for select to authenticated using (public.sc_can_ban_here(chat_id));
drop policy if exists "messages: members read" on public.messages;
-- (select …) считается один раз на запрос, а не на каждую строку (круг 3); видимость та же, что у sc_is_member
create policy "messages: members read" on public.messages for select to authenticated
  using (chat_id in (select k.chat_id from public.chat_members k where k.user_id = (select auth.uid()))
         and (select public.me_ok()) and (expires_at is null or expires_at > now()));
drop policy if exists "messages: members write" on public.messages;
create policy "messages: members write" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and (select public.me_ok())
              and chat_id in (select k.chat_id from public.chat_members k where k.user_id = (select auth.uid())));
drop policy if exists "messages: edit own" on public.messages;
create policy "messages: edit own" on public.messages for update to authenticated
  using (sender_id = auth.uid() and not deleted and kind in ('text', 'photo', 'file'))
  with check (sender_id = auth.uid());
drop policy if exists "reactions: members read" on public.reactions;
create policy "reactions: members read" on public.reactions for select to authenticated
  using ((select public.me_ok()) and exists(select 1 from public.messages m where m.id = message_id
           and m.chat_id in (select k.chat_id from public.chat_members k where k.user_id = (select auth.uid()))
           and (m.expires_at is null or m.expires_at > now())));

revoke insert, update, delete on public.chats, public.chat_members, public.chat_bans, public.reactions from anon, authenticated;
revoke update, delete on public.messages from anon, authenticated;
grant update (body) on public.messages to authenticated;   -- редактировать можно только текст
revoke all on public.chats, public.chat_members, public.chat_bans, public.messages, public.reactions,
  public.friend_requests, public.friendships, public.user_marks, public.sc_notifications from anon;

-- ---------- стикеры и реакции: только из набора сайта (проверка 28.12, круг 2) ----------
create table if not exists public.sc_emoji (
  kind text not null check (kind in ('sticker', 'reaction')),
  id text not null,
  primary key (kind, id)
);
alter table public.sc_emoji enable row level security;
revoke all on public.sc_emoji from anon, authenticated;
-- держать в синхронизации с js/social.js (STICKERS, REACTIONS)
insert into public.sc_emoji(kind, id) values
  ('sticker','🦊'),('sticker','🐼'),('sticker','🐸'),('sticker','🐙'),('sticker','🦄'),('sticker','🐝'),('sticker','🌵'),
  ('sticker','🍩'),('sticker','☕'),('sticker','📚'),('sticker','🧠'),('sticker','💡'),('sticker','🚀'),('sticker','🎉'),
  ('sticker','🔥'),('sticker','💯'),('sticker','👏'),('sticker','😴'),('sticker','🤯'),('sticker','🫡'),
  ('reaction','👍'),('reaction','❤️'),('reaction','😂'),('reaction','😮'),('reaction','🔥'),('reaction','🎉'),('reaction','🙏'),('reaction','👀')
on conflict do nothing;

-- Старые значения не из набора сайта (реакция «constructor», титул «__proto__») ломали чат и список людей (круг 6),
-- а титулы, рамки и стили выше уровня человека остались с тех пор, когда база их не проверяла (круг 7). Сайт такие
-- и так не показывает. Пороги уровней в истории ни разу не повышались, формула уровня та же, что при записи (sc_level),
-- поэтому честно открытое не пропадает. Старые prefs больше 8 КБ (проверка NOT VALID) ужимаем, пока строка не влезет:
-- иначе на ней падали бан, очки и любая правка (круг 8). Ошибка одной строки установку не роняет. Повторный запуск ничего не трогает.
do $$
declare r record; np jsonb; nf text; lvl int; skipped text[] := '{}';
  known text[] := array['title', 'nickStyle', 'bubbleStyle', 'chatBg', 'hwRemind', 'pushTopics', 'hintOpen', 'demoUnlock'];   -- ключи, что читает сайт
begin
  delete from public.reactions x where not exists(select 1 from public.sc_emoji e where e.kind = 'reaction' and e.id = x.emoji);
  for r in select p.id, p.prefs, p.frame, p.xp from public.profiles p loop
    lvl := public.sc_level(r.xp);
    np := r.prefs;
    if jsonb_typeof(np) = 'object' then
      np := np - array(select x.k from (values ('nickStyle', 'nick'), ('bubbleStyle', 'bubble'), ('chatBg', 'bg'), ('title', 'title')) x(k, kind)
        where jsonb_typeof(np -> x.k) <> 'null'
          and coalesce((select s.lvl from public.sc_style_levels s where s.kind = x.kind and s.id = np ->> x.k), 1000) > lvl);
    end if;
    nf := case when coalesce((select s.lvl from public.sc_style_levels s where s.kind = 'frame' and s.id = r.frame), 1000) > lvl then 'none' else r.frame end;
    if octet_length(np::text) > 8000 then
      -- сначала: только ключи сайта и только небольшие значения (hwRemind.tz на 9000 знаков и т. п. уходит)
      if jsonb_typeof(np) = 'object' then
        select coalesce(jsonb_object_agg(e.key, e.value), '{}') into np from jsonb_each(np) e where e.key = any(known) and octet_length(e.value::text) <= 1000;
      end if;
      -- всё ещё много — оставляем только титул и стили (они уже проверены выше)
      if octet_length(np::text) > 8000 or jsonb_typeof(np) <> 'object' then
        select coalesce(jsonb_object_agg(e.key, e.value), '{}') into np
          from jsonb_each(case when jsonb_typeof(np) = 'object' then np else '{}' end) e
          where e.key in ('title', 'nickStyle', 'bubbleStyle', 'chatBg') and octet_length(e.value::text) <= 200;
      end if;
    end if;
    continue when np is not distinct from r.prefs and nf is not distinct from r.frame;
    begin
      update public.profiles set prefs = np, frame = nf where id = r.id;
    exception when others then skipped := skipped || r.id::text;
    end;
  end loop;
  perform set_config('aac.setup_cleanup', case when cardinality(skipped) > 0 then 'skipped' else '' end, false);   -- для строки результата (setup_report)
  if cardinality(skipped) > 0 then raise notice 'чистка оформления пропустила профили (поправить вручную): %', skipped; end if;
  -- Фон группы: только неизвестные сайту id. Уровни тут не смотрим: старая база фон не проверяла, а ставить его могли
  -- и участники с правом «информация», и владелец, которого уже нет, — честный фон пропал бы (круг 8)
  begin
    update public.chats c set bg = null
      where c.bg is not null and not exists(select 1 from public.sc_style_levels s where s.kind = 'bg' and s.id = c.bg);
  exception when others then raise notice 'чистка фона групп пропущена: %', sqlerrm; perform set_config('aac.setup_cleanup', 'skipped', false);
  end;
end $$;

-- ---------- триггер: каждое новое сообщение проходит все правила ----------
-- ---------- защита от спама (04.11): «ведро жетонов» на человека и действие ----------
-- p_burst действий можно сразу, дальше одно в p_gap секунд. Иначе ошибка sc_err_rate (hint = сколько секунд ждать).
create table if not exists public.sc_rate (
  user_id uuid not null references auth.users on delete cascade,
  kind text not null,
  tokens real not null,
  at timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.sc_rate enable row level security;
revoke all on public.sc_rate from anon, authenticated;
create or replace function public.sc_rate_take(p_kind text, p_burst real, p_gap real) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := auth.uid(); t real; a timestamptz; n timestamptz := clock_timestamp();
begin
  if me is null then return; end if;
  insert into public.sc_rate (user_id, kind, tokens, at) values (me, p_kind, p_burst, n) on conflict (user_id, kind) do nothing;
  select tokens, at into t, a from public.sc_rate where user_id = me and kind = p_kind for update;
  t := least(p_burst, t + extract(epoch from (n - a))::real / p_gap);
  if t < 1 then
    raise exception 'sc_err_rate' using hint = greatest(1, ceil((1 - t) * p_gap))::int::text;
  end if;
  update public.sc_rate set tokens = t - 1, at = n where user_id = me and kind = p_kind;
end $$;
revoke execute on function public.sc_rate_take(text, real, real) from public, anon, authenticated;

create or replace function public.sc_msg_before_insert() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare c public.chats; m public.chat_members; me uuid := auth.uid(); other uuid; adm boolean; wait int; md jsonb; sent timestamptz; took boolean := false; was public.messages;
begin
  if public.is_service() then return new; end if;   -- Dashboard/SQL/скрипт: без пользователя (круг 4)
  -- длина — до строки чата и любой работы над текстом: 3–12 МБ «на вид» держали замок чата секунды и задерживали всю группу (CW1)
  if char_length(new.body) > (case when new.kind in ('text', 'system') then 4000 else 1000 end) then raise exception 'sc_err_too_long'; end if;
  if char_length(new.file_name) > 200 or char_length(new.media_path) > 1024 then raise exception 'sc_err_generic'; end if;
  -- порядок блокировок везде один: строка чата → лимиты (sc_rate, sc_quota) → участники, прочтения, отправки (круг 44, CI2/CI3)
  select * into c from public.chats where id = new.chat_id for no key update;
  if c.id is null then raise exception 'sc_err_not_member'; end if;
  if coalesce(current_setting('sc.internal', true), '') <> '1' then perform public.sc_need_member(new.chat_id); end if;   -- BN3
  new.created_at := now(); new.updated_at := now(); new.deleted := false; new.edited_at := null; new.expires_at := null;

  if new.kind = 'system' then
    -- служебные строки («X добавил Y») пишут только функции sc_* ниже
    if coalesce(current_setting('sc.internal', true), '') <> '1' then raise exception 'sc_err_no_rights'; end if;
  else
    if me is null then raise exception 'sc_err_auth'; end if;
    -- повтор после потерянного ответа: уже сохранено — «отправлено» до лимитов и медленного режима; другое содержимое под тем же id — нельзя (круг 44, CQ1)
    if new.client_id is not null then
      select * into was from public.messages where sender_id = me and client_id = new.client_id;
      if was.id is not null then
        if was.chat_id = new.chat_id and was.kind = new.kind and was.media_path is not distinct from new.media_path
           and (was.edited_at is not null or was.body is not distinct from new.body or (was.body is null and btrim(coalesce(new.body, '')) = ''))
           and (was.reply_to is not distinct from new.reply_to or (was.reply_to is null and not exists(select 1 from public.messages r where r.id = new.reply_to and r.chat_id = new.chat_id)))
           and (new.kind <> 'file' or was.file_name is not distinct from new.file_name) then
          raise exception 'sc_err_sent' using errcode = '23505';   -- сайт по 23505 берёт сохранённое сообщение
        end if;
        raise exception 'sc_err_generic';
      end if;
    end if;
    perform public.sc_rate_take('msg', 10, 2);   -- защита от спама: 10 подряд, дальше 1 в 2 с
    new.sender_id := me;
    select * into m from public.chat_members where chat_id = new.chat_id and user_id = me;
    if m.user_id is null then raise exception 'sc_err_not_member'; end if;
    -- права в этом чате — до запрещённых слов и счётчиков: без замков, отказ с откатом; ограниченный слышит «ограничен», а не «слово» (CW1)
    if c.kind = 'direct' then
      select user_id into other from public.chat_members where chat_id = c.id and user_id <> me limit 1;
      if other is null or not public.sc_are_friends(me, other) then raise exception 'sc_err_not_friends'; end if;
      if public.sc_blocked_either(me, other) then raise exception 'sc_err_blocked'; end if;
    elsif c.kind = 'support' and not public.sc_support_alive(c) then
      raise exception 'sc_err_no_user';   -- автор удалил аккаунт: история остаётся админам, но больше не растёт (DJ1)
    elsif c.kind = 'group' then
      adm := m.role in ('owner', 'admin');
      if not adm then
        if c.only_admins then raise exception 'sc_err_only_admins'; end if;
        if m.restricted_until is not null and m.restricted_until > now() then raise exception 'sc_err_restricted'; end if;
        if new.kind = 'text' and not c.p_text then raise exception 'sc_err_no_text'; end if;
        if new.kind = 'photo' and not c.p_photos then raise exception 'sc_err_no_photos'; end if;
        if new.kind = 'file' and not c.p_files then raise exception 'sc_err_no_files'; end if;
        if new.kind = 'sticker' and not c.p_stickers then raise exception 'sc_err_no_stickers'; end if;
        if new.kind <> 'sticker' and not c.p_links and public.sc_has_link(new.body) then raise exception 'sc_err_no_links'; end if;   -- имя файла не кликается — не проверяем (круг 45, CM7)
        sent := (select x.at from public.chat_sent x where x.chat_id = c.id and x.user_id = me);
        if c.slow_sec > 0 and sent is not null and sent + make_interval(secs => c.slow_sec) > now() then
          wait := greatest(1, ceil(extract(epoch from (sent + make_interval(secs => c.slow_sec) - now())))::int);
          raise exception 'sc_err_slow' using hint = wait::text;
        end if;
      end if;
    end if;
    -- запрещённое слово в группе (и для админов): отказ без отката, поэтому — до счётчиков дня, иначе отказ их тратил (CU2).
    -- Попытка остаётся в лимите сообщений (sc_rate выше). Список слов участникам виден, как правила группы: сайт по нему
    -- предупреждает до отправки; эта проверка — для старых сайтов и обхода сайта (CM1, CT3). Строку не пишем; сайт по пустому
    -- ответу пишет «запрещённое слово». Имя — только у файла (у фото и текста его ниже стирают)
    if c.kind = 'group' and (public.sc_has_banned_f(c.banned_fold, new.body)
                             or (new.kind = 'file' and public.sc_has_banned_f(c.banned_fold, new.file_name))) then
      return null;
    end if;
    -- за сутки от одного человека не больше 1500 сообщений и ~3 МБ текста: иначе один аккаунт забьёт базу (проверка 28.12).
    -- Тоже счётчиком, не подсчётом строк: в группе с автоудалением уборка стирала бы сообщения из подсчёта (CT2)
    if not public.quota_take(me, 'msgday', 1, 1500, interval '1 day') then raise exception 'sc_err_day_limit'; end if;
    -- байты — счётчиком: в него же идёт и рост при правке (круг 2)
    if not public.quota_take(me, 'msg_bytes', coalesce(octet_length(new.body), 0), 3000000, interval '1 day') then
      raise exception 'sc_err_day_limit';
    end if;
    -- форма сообщения
    if new.kind in ('text', 'photo', 'file', 'sticker') and new.body is not null and btrim(new.body) = '' then new.body := null; end if;
    if new.kind = 'text' and new.body is null then raise exception 'sc_err_empty'; end if;
    if new.kind = 'sticker' and (new.body is null or char_length(new.body) > 16) then raise exception 'sc_err_empty'; end if;
    -- стикер — только из набора сайта (буквы в кружках и т. п. проходили мимо любого «запрета букв»)
    if new.kind = 'sticker' and not exists(select 1 from public.sc_emoji e where e.kind = 'sticker' and e.id = new.body) then raise exception 'sc_err_generic'; end if;
    if new.kind in ('photo', 'file') then
      -- путь — как пишет сайт: «чат/я/имя», имя только из [A-Za-z0-9._-]: «?», «#», «%» в имени уводили чужой сайт на другой путь (CX3)
      if new.media_path is null or new.media_path !~ ('^' || new.chat_id::text || '/' || me::text || '/[A-Za-z0-9._-]{1,200}$') then
        raise exception 'sc_err_generic';
      end if;
      -- файл должен лежать в бакете; размер берём у Storage, а не у браузера (проверка 28.12)
      select o.metadata into md from storage.objects o where o.bucket_id = 'chat' and o.name = new.media_path;
      if not found then raise exception 'sc_err_generic'; end if;
      if md->>'size' ~ '^[0-9]{1,15}$' then new.file_size := least((md->>'size')::bigint, 2147483647)::int; end if;
      -- путь одноразовый: занят другим сообщением (или был занят) — нельзя; повтор того же сообщения отвечен выше (CQ1)
      insert into public.chat_paths(h, path, chat_id, user_id) values (md5(new.media_path)::uuid, new.media_path, new.chat_id, me) on conflict (h) do nothing;
      took := found;
      if not took then raise exception 'sc_err_generic'; end if;
      if new.file_size is not null and (new.file_size < 0 or new.file_size > 10485760) then raise exception 'sc_err_generic'; end if;
      if new.body is not null and char_length(new.body) > 1000 then raise exception 'sc_err_too_long'; end if;
    else
      new.media_path := null; new.file_name := null; new.file_size := null;
    end if;
    if new.kind = 'photo' then new.file_name := null; new.file_size := null; end if;
    if public.has_bidi(new.file_name) then raise exception 'sc_err_bidi'; end if;   -- круг 19, AM3
    if new.reply_to is not null and not exists(select 1 from public.messages where id = new.reply_to and chat_id = new.chat_id) then
      new.reply_to := null;
    end if;

    insert into public.chat_reads(chat_id, user_id, last_read_at, last_sent_at) values (c.id, me, now(), now())   -- закрыто (BE3, BH1)
      on conflict (chat_id, user_id) do update set last_read_at = excluded.last_read_at, last_sent_at = excluded.last_sent_at;
    if c.kind = 'group' then
      insert into public.chat_sent(chat_id, user_id, at) values (c.id, me, now()) on conflict (chat_id, user_id) do update set at = excluded.at;
    end if;
  end if;

  if c.autodel_sec > 0 and not (c.kind = 'group' and c.autodel_scope = 'except_admins'
      and exists(select 1 from public.chat_members where chat_id = c.id and user_id = new.sender_id and role in ('owner', 'admin'))) then
    new.expires_at := now() + make_interval(secs => c.autodel_sec);
  end if;
  update public.chats set last_msg_at = now() where id = c.id;
  return new;
end $$;
drop trigger if exists sc_messages_bi on public.messages;
create trigger sc_messages_bi before insert on public.messages
  for each row execute function public.sc_msg_before_insert();
-- счётчик дня (CT2) при установке — не меньше сообщений своего окна, как считало прежнее правило: иначе +1500 в день переноса,
-- и после отката и новой установки старая строка оставалась бы низкой (CV1). Закрытое окно — заново; открытое — считаем только
-- сообщения с его начала (CX2); строки нет — сообщения за сутки. Повторный запуск ничего не меняет
delete from public.sc_quota where kind = 'msgday' and win <= now() - interval '1 day';
update public.sc_quota q set n = c.n
  from (select k.user_id, count(*) n from public.sc_quota k join public.messages x on x.sender_id = k.user_id and x.created_at >= k.win
         where k.kind = 'msgday' group by k.user_id) c
 where q.kind = 'msgday' and q.user_id = c.user_id and c.n > q.n;
insert into public.sc_quota(user_id, kind, n, win)
  select x.sender_id, 'msgday', count(*), min(x.created_at) from public.messages x
   where x.sender_id is not null and x.created_at > now() - interval '1 day' group by x.sender_id
on conflict (user_id, kind) do nothing;

-- правка своего сообщения: те же запрещённые слова; служебные правки (удаление, реакции) — только из sc_*
create or replace function public.sc_msg_before_update() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare c public.chats; m public.chat_members;
begin
  if coalesce(current_setting('sc.internal', true), '') = '1' or public.is_service() then return new; end if;   -- круг 4: и Dashboard/SQL
  -- длина — до строки чата и разбора текста (CW1)
  if char_length(new.body) > (case when old.kind = 'text' then 4000 else 1000 end) then raise exception 'sc_err_too_long'; end if;
  if char_length(new.file_name) > 200 or char_length(new.media_path) > 1024 then raise exception 'sc_err_generic'; end if;
  -- удалили сообщение, на которое отвечали: внешний ключ сам обнуляет reply_to — это пропускаем (иначе падали
  -- автоудаление по расписанию, удаление группы и правки в Dashboard, круг 3)
  if old.reply_to is not null and new.reply_to is null and to_jsonb(new) - 'reply_to' = to_jsonb(old) - 'reply_to' then return new; end if;
  -- аккаунт удаляют (on delete set null): сообщение остаётся без автора, ничего не проверяем
  if new.sender_id is null and old.sender_id is not null
     and not exists(select 1 from public.profiles where id = old.sender_id) then return new; end if;
  if old.deleted or old.kind not in ('text', 'photo', 'file') then raise exception 'sc_err_no_rights'; end if;
  select * into c from public.chats where id = old.chat_id for no key update;   -- строка чата — первой, как везде (CI2/CI3)
  perform public.sc_rate_take('edit', 10, 3);
  if new.body is not null and btrim(new.body) = '' then new.body := null; end if;
  if old.kind = 'text' and new.body is null then raise exception 'sc_err_empty'; end if;
  if old.kind <> 'text' and new.body is not null and char_length(new.body) > 1000 then raise exception 'sc_err_too_long'; end if;
  -- править можно, только если сейчас мог бы и написать: не выгнан, не ограничен, всё ещё друзья (проверка 28.12)
  select * into m from public.chat_members where chat_id = old.chat_id and user_id = old.sender_id;
  if m.user_id is null or not public.me_ok() then raise exception 'sc_err_not_member'; end if;
  if c.kind = 'direct' and not exists(select 1 from public.chat_members k where k.chat_id = c.id and k.user_id <> old.sender_id
                                      and public.sc_are_friends(old.sender_id, k.user_id)) then raise exception 'sc_err_not_friends'; end if;
  if c.kind = 'support' and not public.sc_support_alive(c) then raise exception 'sc_err_no_user'; end if;   -- тред удалённого — только чтение (DK2)
  if c.kind = 'group' and m.role = 'member' then
    if c.only_admins then raise exception 'sc_err_only_admins'; end if;
    if m.restricted_until is not null and m.restricted_until > now() then raise exception 'sc_err_restricted'; end if;
    if old.kind = 'text' and not c.p_text then raise exception 'sc_err_no_text'; end if;
    if old.kind = 'photo' and not c.p_photos then raise exception 'sc_err_no_photos'; end if;
    if old.kind = 'file' and not c.p_files then raise exception 'sc_err_no_files'; end if;
  end if;
  -- заблокированный не может переписать старые сообщения в личке (проверка 10.12)
  if c.kind = 'direct' and exists(select 1 from public.chat_members k where k.chat_id = c.id and k.user_id <> old.sender_id
                                   and public.sc_blocked_either(old.sender_id, k.user_id)) then raise exception 'sc_err_blocked'; end if;
  if c.kind = 'group' and public.sc_has_banned_f(c.banned_fold, new.body) then raise exception 'sc_err_banned_word'; end if;
  if c.kind = 'group' and not c.p_links and public.sc_has_link(new.body)
     and not exists(select 1 from public.chat_members where chat_id = c.id and user_id = old.sender_id and role in ('owner', 'admin')) then
    raise exception 'sc_err_no_links';
  end if;
  -- то, на сколько текст вырос, идёт в суточный лимит ~3 МБ (иначе правкой старых сообщений лимит обходили, круг 2)
  if coalesce(octet_length(new.body), 0) > coalesce(octet_length(old.body), 0)
     and not public.quota_take(old.sender_id, 'msg_bytes', octet_length(new.body) - coalesce(octet_length(old.body), 0), 3000000, interval '1 day') then
    raise exception 'sc_err_day_limit';
  end if;
  -- менять можно только текст
  new.id := old.id; new.chat_id := old.chat_id; new.sender_id := old.sender_id; new.kind := old.kind;
  new.media_path := old.media_path; new.file_name := old.file_name; new.file_size := old.file_size; new.reply_to := old.reply_to;
  new.created_at := old.created_at; new.expires_at := old.expires_at; new.deleted := old.deleted;
  new.edited_at := now(); new.updated_at := now();
  return new;
end $$;
drop trigger if exists sc_messages_bu on public.messages;
create trigger sc_messages_bu before update on public.messages
  for each row execute function public.sc_msg_before_update();
-- символы направления текста, сохранённые раньше (имя файла, название и описание группы, ник), убираем — только сами знаки (круги 20 AO7, 44 CN1).
-- Название из одних знаков — «Группа» на языке владельца (по его уведомлениям), иначе по умолчанию сайта — иврит.
-- Установка идёт без пользователя (is_service): триггеры правок их пропускают. Ошибка — не роняет установку.
do $$
declare n int;
begin
  begin
    update public.messages set file_name = nullif(regexp_replace(file_name, '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]', '', 'g'), '')
      where file_name ~ '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]';
    get diagnostics n = row_count; if n > 0 then raise notice 'bidi: % file name(s) cleaned', n; end if;
    update public.chats c set title = coalesce(nullif(btrim(regexp_replace(title, '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]', '', 'g')), ''),
                              case (select s.lang from public.push_subs s where s.user_id = c.owner_id order by s.created_at desc limit 1)
                                when 'ru' then 'Группа' when 'en' then 'Group' else 'קבוצה' end),
                            about = nullif(btrim(regexp_replace(about, '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]', '', 'g')), '')
      where title ~ '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]' or about ~ '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]';
    get diagnostics n = row_count; if n > 0 then raise notice 'bidi: % group(s) cleaned', n; end if;
    update public.profiles set name = coalesce(nullif(btrim(regexp_replace(name, '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]', '', 'g')), ''), 'User ' || left(id::text, 4))
      where name ~ '[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]';
    get diagnostics n = row_count; if n > 0 then raise notice 'bidi: % name(s) cleaned', n; end if;
  exception when others then raise notice 'bidi cleanup skipped: %', sqlerrm;
  end;
end $$;
-- имена и названия, сохранённые до запрета «Поддержки» и похожих на имя админа (круги 26–28, BA5, BC4): нейтральные.
-- Имена с буквами не из списка письменностей (BC3) не трогаем: менять их нельзя только на новые такие же.
-- Админов сайта не трогаем. Ошибка — не роняет установку
do $$
declare n int;
begin
  begin
    update public.profiles p set name = 'User ' || left(p.id::text, 4)
      where p.role <> 'admin' and (public.name_reserved(p.name) or exists(select 1 from public.profiles a where a.role = 'admin' and a.id <> p.id
                                    and public.name_look(a.name) = public.name_look(p.name) and public.name_look(a.name) <> ''));
    get diagnostics n = row_count; if n > 0 then raise notice 'names: % profile(s) renamed to User xxxx', n; end if;
    update public.chats set title = 'Group' where kind = 'group' and (public.name_reserved(title) or public.name_admin_like(title, owner_id));   -- BC4
    get diagnostics n = row_count; if n > 0 then raise notice 'names: % group(s) renamed to Group', n; end if;
  exception when others then raise notice 'reserved name cleanup skipped: %', sqlerrm;
  end;
end $$;

-- служебная строка в чат
create or replace function public.sc_system(p_chat uuid, p_actor uuid, p_event text, p_target uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform set_config('sc.internal', '1', true);
  insert into public.messages(chat_id, sender_id, kind, body)
  values (p_chat, p_actor, 'system', json_build_object('e', p_event, 't', p_target)::text);
  perform set_config('sc.internal', '', true);
end $$;
revoke execute on function public.sc_system(uuid, uuid, text, uuid) from public, anon, authenticated;

-- ---------- список чатов с последним сообщением и счётчиком непрочитанных ----------
create or replace function public.sc_my_chats() returns json
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(json_agg(x order by x.last_msg_at desc), '[]'::json) from (
    select c.id, c.kind, c.title, c.bg, c.pinned_msg_id, c.last_msg_at, me.role, coalesce(r.muted, false) as muted, c.owner_id,
      (select count(*) from public.chat_members k where k.chat_id = c.id) as member_count,
      (select k.user_id from public.chat_members k where k.chat_id = c.id and k.user_id <> me.user_id limit 1) as other_id,
      (select row_to_json(l) from (
          select mm.id, mm.sender_id, mm.kind, mm.body, mm.file_name, mm.created_at from public.messages mm
          where mm.chat_id = c.id and not mm.deleted and (mm.expires_at is null or mm.expires_at > now())
          order by mm.id desc limit 1) l) as last,
      (select count(*) from public.messages mm where mm.chat_id = c.id
          and mm.created_at > greatest(me.last_read_at, r.last_read_at)
          and mm.sender_id is distinct from me.user_id and not mm.deleted and mm.kind <> 'system'
          and (mm.expires_at is null or mm.expires_at > now())) as unread
    from public.chats c join public.chat_members me on me.chat_id = c.id and me.user_id = auth.uid()
      left join public.chat_reads r on r.chat_id = me.chat_id and r.user_id = me.user_id
    where public.me_ok()   -- забаненный со старым токеном не читает чаты (проверка 28.12)
  ) x;
$$;

create or replace function public.sc_mute(p_chat uuid, p_on boolean) returns void
language sql security definer set search_path = public, pg_temp as $$
  -- то же значение ещё раз — ни записи, ни жетона (круг 52)
  select public.sc_rate_take('mute', 20, 2)
    where not exists(select 1 from public.chat_reads where chat_id = p_chat and user_id = auth.uid() and muted = coalesce(p_on, true));
  insert into public.chat_reads(chat_id, user_id, muted)   -- в закрытой таблице: другим не видно (BH1)
    select p_chat, auth.uid(), coalesce(p_on, true)
    where public.me_ok() and exists(select 1 from public.chat_members where chat_id = p_chat and user_id = auth.uid())
      and not exists(select 1 from public.chat_reads where chat_id = p_chat and user_id = auth.uid() and muted = coalesce(p_on, true))
  on conflict (chat_id, user_id) do update set muted = excluded.muted;
$$;
-- свой «без звука» для шапки чата (BH1)
create or replace function public.sc_muted(p_chat uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select r.muted from public.chat_reads r where r.chat_id = p_chat and r.user_id = auth.uid()), false) and public.me_ok();
$$;
-- сколько секунд ещё ждать медленного режима — по часам сервера (как проверка в sc_msg_before_insert): отсчёт на сайте
-- не зависит от часов устройства; выключили режим или сделали админом — 0 (круг 44, CD3)
create or replace function public.sc_slow_left(p_chat uuid) returns int
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select greatest(0, ceil(extract(epoch from (s.at + make_interval(secs => c.slow_sec) - now()))))::int
    from public.chats c
    join public.chat_members m on m.chat_id = c.id and m.user_id = auth.uid() and m.role not in ('owner', 'admin')
    join public.chat_sent s on s.chat_id = c.id and s.user_id = auth.uid()
    where c.id = p_chat and c.kind = 'group' and c.slow_sec > 0 and public.me_ok()), 0);
$$;

-- время — только в chat_reads, у всех (BE3)
create or replace function public.sc_here(p_chat uuid, p_on boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  -- «ушёл» — без предела (отказ держал бы пуши выключенными до 25 с, DA1); уже снято — ничего не пишем
  if not coalesce(p_on, true) then
    update public.chat_reads set here_at = null where chat_id = p_chat and user_id = auth.uid() and here_at is not null;
    return;
  end if;
  perform public.sc_rate_take('here', 120, 0.5);   -- 2 чата в секунду минуту подряд — ещё не предел
  insert into public.chat_reads(chat_id, user_id, here_at)
    select p_chat, auth.uid(), now()
    where public.me_ok() and exists(select 1 from public.chat_members where chat_id = p_chat and user_id = auth.uid())
  on conflict (chat_id, user_id) do update set here_at = excluded.here_at;
end $$;

create or replace function public.sc_mark_read(p_chat uuid) returns void
language sql security definer set search_path = public, pg_temp as $$
  select public.sc_rate_take('read', 120, 0.5);   -- CZ4; как у sc_here: быстрый переход по чатам не упирается (DA1)
  insert into public.chat_reads(chat_id, user_id, last_read_at)
    select p_chat, auth.uid(), now()
    where public.me_ok() and exists(select 1 from public.chat_members where chat_id = p_chat and user_id = auth.uid())
  on conflict (chat_id, user_id) do update set last_read_at = excluded.last_read_at;
$$;

-- кто до какого времени прочитал. Своё — и с вступлением (старое при вступлении не «новое»); чужое — только настоящее
-- прочтение (вступление — не «Прочитано», BH2). Через блок — старое прочтение или своё последнее сообщение: не раньше того,
-- что он сам написал, как и у всех (BG2)
create or replace function public.sc_read_state(p_chat uuid) returns table(user_id uuid, last_read_at timestamptz)
language sql stable security definer set search_path = public, pg_temp as $$
  select k.user_id,
    case when k.user_id = auth.uid() then greatest(k.last_read_at, r.last_read_at)
         when not public.sc_blocked_either(auth.uid(), k.user_id) then r.last_read_at
         else greatest(case when k.last_read_at > k.joined_at then k.last_read_at end, r.last_sent_at) end
  from public.chat_members k left join public.chat_reads r on r.chat_id = k.chat_id and r.user_id = k.user_id
  where k.chat_id = p_chat and public.sc_is_member(p_chat);
$$;

-- личный чат: только между взаимными друзьями
create or replace function public.sc_open_direct(p_other uuid) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); k text; cid uuid;
begin
  if p_other = me then raise exception 'sc_err_self'; end if;
  k := least(me::text, p_other::text) || ':' || greatest(me::text, p_other::text);
  select id into cid from public.chats where direct_key = k;
  if cid is not null then return cid; end if;
  if not public.sc_are_friends(me, p_other) then raise exception 'sc_err_not_friends'; end if;
  if public.sc_blocked_either(me, p_other) then raise exception 'sc_err_blocked'; end if;
  perform public.sc_rate_take('open', 20, 2);   -- новый чат — с пределом частоты, до строки чата (CZ4)
  insert into public.chats(kind, direct_key) values ('direct', k) on conflict (direct_key) do nothing returning id into cid;
  if cid is null then select id into cid from public.chats where direct_key = k; return cid; end if;
  insert into public.chat_members(chat_id, user_id) values (cid, me), (cid, p_other);
  return cid;
end $$;

-- переписка с поддержкой: пользователь + все админы сайта (дружба не нужна). Возвращает id чата.
create or replace function public.sc_support_open() returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); k text := 'support:' || me::text; cid uuid;
begin
  select id into cid from public.chats where direct_key = k;
  if cid is null then
    perform public.sc_rate_take('open', 20, 2);   -- CZ4
    insert into public.chats(kind, direct_key, owner_id) values ('support', k, me)
      on conflict (direct_key) do nothing returning id into cid;
    if cid is null then select id into cid from public.chats where direct_key = k; end if;
  end if;
  insert into public.chat_members(chat_id, user_id) values (cid, me) on conflict do nothing;
  -- новые админы тоже видят переписку
  insert into public.chat_members(chat_id, user_id)
    select cid, p.id from public.profiles p where p.role = 'admin' on conflict do nothing;
  return cid;
end $$;

-- Поддержку видят только админы сайта (и сам автор): сняли с человека админа — он уходит из всех чатов поддержки,
-- назначили — входит во все (раньше бывший админ читал и писал туда дальше, а новый видел старые только после ответа, круг 6)
create or replace function public.sc_profiles_role() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if old.role = 'admin' and new.role is distinct from 'admin' then
    delete from public.chat_members k using public.chats c
      where c.id = k.chat_id and c.kind = 'support' and k.user_id = new.id
        and c.owner_id is distinct from new.id and c.direct_key is distinct from 'support:' || new.id::text;
  elsif new.role = 'admin' and old.role is distinct from 'admin' then
    insert into public.chat_members(chat_id, user_id) select c.id, new.id from public.chats c where c.kind = 'support' on conflict do nothing;
  end if;
  return null;
end $$;
drop trigger if exists sc_profiles_role on public.profiles;
create trigger sc_profiles_role after update of role on public.profiles for each row execute function public.sc_profiles_role();
-- и один раз для того, что уже есть: в поддержке — её автор и нынешние админы
delete from public.chat_members k using public.chats c
  where c.id = k.chat_id and c.kind = 'support' and k.user_id is distinct from c.owner_id
    and c.direct_key is distinct from 'support:' || k.user_id::text   -- автор чата (и в старых строках без owner_id)
    and not exists(select 1 from public.profiles p where p.id = k.user_id and p.role = 'admin');
insert into public.chat_members(chat_id, user_id)
  select c.id, p.id from public.chats c cross join public.profiles p where c.kind = 'support' and p.role = 'admin' on conflict do nothing;
-- удаление пустых чатов (CW2, круг 50) отменено: ломало выход последнего участника и историю поддержки (CY1, CY3)
drop trigger if exists sc_chat_empty on public.chat_members;
drop function if exists public.sc_chat_empty();

-- в названии должен быть хоть один видимый знак: буква, цифра, знак, символ. Убираем всё, что не видно само по себе:
-- надстрочные и прочие соединяемые значки (Mn, Me — всех письменностей, напр. эфиопские \u135D), форматные (Cf),
-- пробелы (Z*), управляющие (Cc) и пустые «буквы» (хангыль-заполнители, пустой брайль). Диапазоны — из Unicode 15.1 (круг 31, BI4)
create or replace function public.sc_title_visible(p text) returns boolean
language sql immutable as $$
  select regexp_replace(coalesce(p, ''), '[\u0001-\u0020\u007F-\u00A0\u00AD\u0300-\u036F\u0483-\u0489\u0591-\u05BD\u05BF\u05C1-\u05C2\u05C4-\u05C5\u05C7\u0600-\u0605\u0610-\u061A\u061C\u064B-\u065F\u0670\u06D6-\u06DD\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED\u070F\u0711\u0730-\u074A\u07A6-\u07B0\u07EB-\u07F3\u07FD\u0816-\u0819\u081B-\u0823\u0825-\u0827\u0829-\u082D\u0859-\u085B\u0890-\u0891\u0898-\u089F\u08CA-\u0902\u093A\u093C\u0941-\u0948\u094D\u0951-\u0957\u0962-\u0963\u0981\u09BC\u09C1-\u09C4\u09CD\u09E2-\u09E3\u09FE\u0A01-\u0A02\u0A3C\u0A41-\u0A42\u0A47-\u0A48\u0A4B-\u0A4D\u0A51\u0A70-\u0A71\u0A75\u0A81-\u0A82\u0ABC\u0AC1-\u0AC5\u0AC7-\u0AC8\u0ACD\u0AE2-\u0AE3\u0AFA-\u0AFF\u0B01\u0B3C\u0B3F\u0B41-\u0B44\u0B4D\u0B55-\u0B56\u0B62-\u0B63\u0B82\u0BC0\u0BCD\u0C00\u0C04\u0C3C\u0C3E-\u0C40\u0C46-\u0C48\u0C4A-\u0C4D\u0C55-\u0C56\u0C62-\u0C63\u0C81\u0CBC\u0CBF\u0CC6\u0CCC-\u0CCD\u0CE2-\u0CE3\u0D00-\u0D01\u0D3B-\u0D3C\u0D41-\u0D44\u0D4D\u0D62-\u0D63\u0D81\u0DCA\u0DD2-\u0DD4\u0DD6\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0EB1\u0EB4-\u0EBC\u0EC8-\u0ECE\u0F18-\u0F19\u0F35\u0F37\u0F39\u0F71-\u0F7E\u0F80-\u0F84\u0F86-\u0F87\u0F8D-\u0F97\u0F99-\u0FBC\u0FC6\u102D-\u1030\u1032-\u1037\u1039-\u103A\u103D-\u103E\u1058-\u1059\u105E-\u1060\u1071-\u1074\u1082\u1085-\u1086\u108D\u109D\u115F-\u1160\u135D-\u135F\u1680\u1712-\u1714\u1732-\u1733\u1752-\u1753\u1772-\u1773\u17B4-\u17B5\u17B7-\u17BD\u17C6\u17C9-\u17D3\u17DD\u180B-\u180F\u1885-\u1886\u18A9\u1920-\u1922\u1927-\u1928\u1932\u1939-\u193B\u1A17-\u1A18\u1A1B\u1A56\u1A58-\u1A5E\u1A60\u1A62\u1A65-\u1A6C\u1A73-\u1A7C\u1A7F\u1AB0-\u1ACE\u1B00-\u1B03\u1B34\u1B36-\u1B3A\u1B3C\u1B42\u1B6B-\u1B73\u1B80-\u1B81\u1BA2-\u1BA5\u1BA8-\u1BA9\u1BAB-\u1BAD\u1BE6\u1BE8-\u1BE9\u1BED\u1BEF-\u1BF1\u1C2C-\u1C33\u1C36-\u1C37\u1CD0-\u1CD2\u1CD4-\u1CE0\u1CE2-\u1CE8\u1CED\u1CF4\u1CF8-\u1CF9\u1DC0-\u1DFF\u2000-\u200F\u2028-\u202F\u205F-\u2064\u2066-\u206F\u20D0-\u20F0\u2800\u2CEF-\u2CF1\u2D7F\u2DE0-\u2DFF\u3000\u302A-\u302D\u3099-\u309A\u3164\uA66F-\uA672\uA674-\uA67D\uA69E-\uA69F\uA6F0-\uA6F1\uA802\uA806\uA80B\uA825-\uA826\uA82C\uA8C4-\uA8C5\uA8E0-\uA8F1\uA8FF\uA926-\uA92D\uA947-\uA951\uA980-\uA982\uA9B3\uA9B6-\uA9B9\uA9BC-\uA9BD\uA9E5\uAA29-\uAA2E\uAA31-\uAA32\uAA35-\uAA36\uAA43\uAA4C\uAA7C\uAAB0\uAAB2-\uAAB4\uAAB7-\uAAB8\uAABE-\uAABF\uAAC1\uAAEC-\uAAED\uAAF6\uABE5\uABE8\uABED\uFB1E\uFE00-\uFE0F\uFE20-\uFE2F\uFEFF\uFFA0\uFFF9-\uFFFB\U000101FD\U000102E0\U00010376-\U0001037A\U00010A01-\U00010A03\U00010A05-\U00010A06\U00010A0C-\U00010A0F\U00010A38-\U00010A3A\U00010A3F\U00010AE5-\U00010AE6\U00010D24-\U00010D27\U00010EAB-\U00010EAC\U00010EFD-\U00010EFF\U00010F46-\U00010F50\U00010F82-\U00010F85\U00011001\U00011038-\U00011046\U00011070\U00011073-\U00011074\U0001107F-\U00011081\U000110B3-\U000110B6\U000110B9-\U000110BA\U000110BD\U000110C2\U000110CD\U00011100-\U00011102\U00011127-\U0001112B\U0001112D-\U00011134\U00011173\U00011180-\U00011181\U000111B6-\U000111BE\U000111C9-\U000111CC\U000111CF\U0001122F-\U00011231\U00011234\U00011236-\U00011237\U0001123E\U00011241\U000112DF\U000112E3-\U000112EA\U00011300-\U00011301\U0001133B-\U0001133C\U00011340\U00011366-\U0001136C\U00011370-\U00011374\U00011438-\U0001143F\U00011442-\U00011444\U00011446\U0001145E\U000114B3-\U000114B8\U000114BA\U000114BF-\U000114C0\U000114C2-\U000114C3\U000115B2-\U000115B5\U000115BC-\U000115BD\U000115BF-\U000115C0\U000115DC-\U000115DD\U00011633-\U0001163A\U0001163D\U0001163F-\U00011640\U000116AB\U000116AD\U000116B0-\U000116B5\U000116B7\U0001171D-\U0001171F\U00011722-\U00011725\U00011727-\U0001172B\U0001182F-\U00011837\U00011839-\U0001183A\U0001193B-\U0001193C\U0001193E\U00011943\U000119D4-\U000119D7\U000119DA-\U000119DB\U000119E0\U00011A01-\U00011A0A\U00011A33-\U00011A38\U00011A3B-\U00011A3E\U00011A47\U00011A51-\U00011A56\U00011A59-\U00011A5B\U00011A8A-\U00011A96\U00011A98-\U00011A99\U00011C30-\U00011C36\U00011C38-\U00011C3D\U00011C3F\U00011C92-\U00011CA7\U00011CAA-\U00011CB0\U00011CB2-\U00011CB3\U00011CB5-\U00011CB6\U00011D31-\U00011D36\U00011D3A\U00011D3C-\U00011D3D\U00011D3F-\U00011D45\U00011D47\U00011D90-\U00011D91\U00011D95\U00011D97\U00011EF3-\U00011EF4\U00011F00-\U00011F01\U00011F36-\U00011F3A\U00011F40\U00011F42\U00013430-\U00013440\U00013447-\U00013455\U00016AF0-\U00016AF4\U00016B30-\U00016B36\U00016F4F\U00016F8F-\U00016F92\U00016FE4\U0001BC9D-\U0001BC9E\U0001BCA0-\U0001BCA3\U0001CF00-\U0001CF2D\U0001CF30-\U0001CF46\U0001D167-\U0001D169\U0001D173-\U0001D182\U0001D185-\U0001D18B\U0001D1AA-\U0001D1AD\U0001D242-\U0001D244\U0001DA00-\U0001DA36\U0001DA3B-\U0001DA6C\U0001DA75\U0001DA84\U0001DA9B-\U0001DA9F\U0001DAA1-\U0001DAAF\U0001E000-\U0001E006\U0001E008-\U0001E018\U0001E01B-\U0001E021\U0001E023-\U0001E024\U0001E026-\U0001E02A\U0001E08F\U0001E130-\U0001E136\U0001E2AE\U0001E2EC-\U0001E2EF\U0001E4EC-\U0001E4EF\U0001E8D0-\U0001E8D6\U0001E944-\U0001E94A\U000E0001\U000E0020-\U000E007F\U000E0100-\U000E01EF]+', '', 'g') <> '';
$$;
revoke execute on function public.sc_title_visible(text) from public, anon, authenticated;
-- группа из друзей, максимум 50 человек
create or replace function public.sc_create_group(p_title text, p_members uuid[]) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); cid uuid; x uuid; ids uuid[]; n int; ttl text := btrim(coalesce(p_title, ''));
begin
  if ttl = '' or char_length(ttl) > 64 then raise exception 'sc_err_title'; end if;
  if public.has_bidi(ttl) then raise exception 'sc_err_bidi'; end if;
  if not public.sc_title_visible(ttl) then raise exception 'sc_err_title'; end if;   -- одни невидимые знаки (BE6, BI4); «:)», «???» — можно (BG3)
  if not public.name_script_ok(ttl) then raise exception 'sc_err_name_letters'; end if;   -- круг 28, BC3
  if public.name_reserved(ttl) or public.name_admin_like(ttl, me) then raise exception 'sc_err_title_taken'; end if;   -- как поддержка или админ сайта (K1, BC4)
  -- 3 группы подряд, дальше 1 в 20 мин; админ сайта — 20 подряд, дальше 1 в минуту (DD3)
  if public.is_admin() then perform public.sc_rate_take('group', 20, 60); else perform public.sc_rate_take('group', 3, 1200); end if;
  select coalesce(array_agg(distinct u), '{}') into ids from unnest(coalesce(p_members, '{}')) u where u <> me;
  if cardinality(ids) + 1 > 50 then raise exception 'sc_err_group_full'; end if;
  foreach x in array ids loop
    if not public.sc_are_friends(me, x) then raise exception 'sc_err_not_friends'; end if;
  end loop;
  -- блок важен только между мной и человеком: такого молча пропускаем (сайт: «Не всех удалось добавить»);
  -- блоки между другими не мешают, как и в готовой группе — раньше отказ всего списка выдавал чужую блокировку (круг 25, AY1/AZ1)
  n := cardinality(ids);
  select coalesce(array_agg(u), '{}') into ids from unnest(ids) u where not public.sc_blocked_either(me, u);
  -- никого не осталось: null, а не ошибка — ошибка откатила бы и попытку в лимите групп
  if n > 0 and cardinality(ids) = 0 then return null; end if;
  insert into public.chats(kind, title, owner_id) values ('group', ttl, me) returning id into cid;
  insert into public.chat_members(chat_id, user_id, role, r_info, r_delete, r_ban, r_add, r_pin, r_promote)
    values (cid, me, 'owner', true, true, true, true, true, true);
  perform public.sc_system(cid, me, 'created', null);
  foreach x in array ids loop
    insert into public.chat_members(chat_id, user_id) values (cid, x);
    insert into public.sc_notifications(user_id, kind, actor_id, chat_id) values (x, 'added', me, cid);
  end loop;
  return cid;
end $$;

create or replace function public.sc_group_add(p_chat uuid, p_users uuid[]) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); x uuid; n int := 0; total int; b public.chat_bans;
begin
  perform public.sc_need_member(p_chat);   -- BN3
  -- размер — до любой работы: в группе всё равно не больше 50 (огромный список занимал базу на секунды, круг 5)
  if coalesce(cardinality(p_users), 0) > 50 then raise exception 'sc_err_group_full'; end if;
  if not exists(select 1 from public.chats where id = p_chat and kind = 'group') then raise exception 'sc_err_not_member'; end if;
  if not public.sc_can(p_chat, me, 'add') then raise exception 'sc_err_no_rights'; end if;
  perform 1 from public.chats where id = p_chat for update;   -- одновременные добавления по очереди: не больше 50; строка чата — первой (CI2)
  perform public.sc_rate_take('gmod', 20, 6);   -- добавить, выгнать и бан — один общий лимит (круг 28, BD6)
  foreach x in array coalesce(p_users, '{}') loop
    continue when x = me or exists(select 1 from public.chat_members where chat_id = p_chat and user_id = x);
    if not public.sc_are_friends(me, x) then raise exception 'sc_err_not_friends'; end if;
    -- блок между мной и человеком — молча пропускаем (сайт сравнит число); блоки с другими участниками не мешают (круг 25, AY1/AZ1)
    continue when public.sc_blocked_either(me, x);
    select * into b from public.chat_bans where chat_id = p_chat and user_id = x;
    -- забанен, а у меня нет права банить — тоже молча: «Не всех удалось добавить», бан скрыт от тех, кто его не видит (круг 31, BI5)
    continue when b.user_id is not null and (b.until is null or b.until > now()) and not public.sc_can(p_chat, me, 'ban');
    delete from public.chat_bans where chat_id = p_chat and user_id = x;
    select count(*) into total from public.chat_members where chat_id = p_chat;
    if total >= 50 then raise exception 'sc_err_group_full'; end if;
    insert into public.chat_members(chat_id, user_id) values (p_chat, x);
    -- одно «добавил в группу» на человека и группу, и снова — не чаще раза в час (круги 6, 28 BD6)
    if not exists(select 1 from public.sc_notifications where user_id = x and kind = 'added' and chat_id = p_chat
                  and created_at > now() - interval '1 hour') then
      delete from public.sc_notifications where user_id = x and kind = 'added' and chat_id = p_chat;
      insert into public.sc_notifications(user_id, kind, actor_id, chat_id) values (x, 'added', me, p_chat);
    end if;
    perform public.sc_system(p_chat, me, 'added', x);
    n := n + 1;
  end loop;
  return n;
end $$;

-- действия с участником: kick | ban | unban | restrict | unrestrict | promote | demote
-- JSON от браузера: объект, и у каждого известного ключа свой тип (null можно). Раньше проходили число, массив, «true» строкой (круг 7).
-- ["int", от, до] — целое в этих границах: дробное или огромное число давало сырую ошибку базы вместо sc_err_* (круг 8)
create or replace function public.sc_json_ok(j jsonb, spec jsonb) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  select j is not null and jsonb_typeof(j) = 'object'
     and not exists(select 1 from jsonb_each(j) e where jsonb_typeof(e.value) <> 'null' and (spec -> e.key) is not null and not (
       case when spec -> e.key ->> 0 <> 'int' then (spec -> e.key) ? jsonb_typeof(e.value)
            when jsonb_typeof(e.value) <> 'number' then false
            else (e.value #>> '{}')::numeric between (spec -> e.key ->> 1)::numeric and (spec -> e.key ->> 2)::numeric
                 and (e.value #>> '{}')::numeric % 1 = 0 end));
$$;

-- снять админа и всех, кого он назначил (и дальше по цепочке): иначе назначенный тут же повышал его обратно (круг 25, AY2)
create or replace function public.sc_demote_tree(p_chat uuid, p_user uuid) returns void
language sql security definer set search_path = public, pg_temp as $$
  update public.chat_members set role = 'member', promoted_by = null,
    r_info = false, r_delete = false, r_ban = false, r_add = false, r_pin = false, r_promote = false
    where chat_id = p_chat and role = 'admin' and user_id in (
      with recursive d(u) as (select p_user union select k.user_id from public.chat_members k join d on k.promoted_by = d.u
                              where k.chat_id = p_chat and k.role = 'admin')
      select u from d);
$$;
revoke execute on function public.sc_demote_tree(uuid, uuid) from public, anon, authenticated;

drop function if exists public.sc_member_action(uuid, uuid, text, timestamptz, jsonb);   -- срок стал текстом (круг 8)
create or replace function public.sc_member_action(p_chat uuid, p_user uuid, p_action text,
  p_until text default null, p_rights jsonb default '{}'::jsonb) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); a public.chat_members; t public.chat_members; ok boolean; until_at timestamptz;
begin
  perform public.sc_rate_take('gact', 30, 2);   -- любое действие с участником; до любых замков — свой вид жетона (круг 52)
  perform public.sc_need_member(p_chat);   -- BN3
  -- срок — текстом и проверяем сами: «not-a-date» в параметре timestamptz давал сырую ошибку базы (круг 8)
  if p_until is not null then
    begin until_at := p_until::timestamptz; exception when others then raise exception 'sc_err_generic'; end;
  end if;
  if not exists(select 1 from public.chats where id = p_chat and kind = 'group') then raise exception 'sc_err_not_member'; end if;
  -- роли и права в группе меняем по очереди, и свою строку и цель читаем уже после очереди: иначе «повысить» шло мимо
  -- одновременного «снять/выгнать» его назначившего — назначенный оставался админом и повышал того обратно (CH1)
  perform 1 from public.chats where id = p_chat for update;
  if p_action in ('kick', 'ban') then perform public.sc_rate_take('gmod', 20, 6); end if;   -- общий с добавлением (BD6); сразу за строкой чата, как в sc_group_add (CI2)
  select * into a from public.chat_members where chat_id = p_chat and user_id = me;
  if a.user_id is null then raise exception 'sc_err_not_member'; end if;
  perform public.sc_need_user(p_user);
  select * into t from public.chat_members where chat_id = p_chat and user_id = p_user;
  if p_user = me then raise exception 'sc_err_self'; end if;
  if t.role = 'owner' then raise exception 'sc_err_owner'; end if;

  if p_action in ('kick', 'ban', 'restrict', 'unrestrict') then
    if not public.sc_can(p_chat, me, 'ban') then raise exception 'sc_err_no_rights'; end if;
    -- админа может ограничить только владелец или тот, кто его назначил
    if t.role = 'admin' and not (a.role = 'owner' or t.promoted_by = me) then raise exception 'sc_err_no_rights'; end if;
    if p_action = 'ban' then
      insert into public.chat_bans(chat_id, user_id, until, by_id) values (p_chat, p_user, until_at, me)
        on conflict (chat_id, user_id) do update set until = excluded.until, by_id = excluded.by_id, created_at = now();
    end if;
    if t.role = 'admin' and p_action <> 'unrestrict' then perform public.sc_demote_tree(p_chat, p_user); end if;   -- его назначенные — тоже (круг 25, AY2)
    if p_action in ('kick', 'ban') then
      if t.user_id is null then return 'ok'; end if;
      delete from public.chat_members where chat_id = p_chat and user_id = p_user;
      perform public.sc_system(p_chat, me, case when p_action = 'ban' then 'banned' else 'kicked' end, p_user);
    elsif p_action = 'restrict' then
      if t.user_id is null then raise exception 'sc_err_not_member'; end if;
      insert into public.chat_restrictions(chat_id, user_id, until) values (p_chat, p_user, coalesce(until_at, 'infinity'::timestamptz))
        on conflict (chat_id, user_id) do update set until = excluded.until;
      update public.chat_members set restricted_until = coalesce(until_at, 'infinity'::timestamptz), role = 'member',
        r_info = false, r_delete = false, r_ban = false, r_add = false, r_pin = false, r_promote = false
        where chat_id = p_chat and user_id = p_user;
    else
      delete from public.chat_restrictions where chat_id = p_chat and user_id = p_user;
      update public.chat_members set restricted_until = null where chat_id = p_chat and user_id = p_user;
    end if;
    return 'ok';
  elsif p_action = 'unban' then
    if not public.sc_can(p_chat, me, 'ban') then raise exception 'sc_err_no_rights'; end if;
    delete from public.chat_bans where chat_id = p_chat and user_id = p_user;
    return 'ok';
  elsif p_action = 'promote' then
    if t.user_id is null then raise exception 'sc_err_not_member'; end if;
    if not public.sc_can(p_chat, me, 'promote') then raise exception 'sc_err_no_rights'; end if;
    if t.role = 'admin' and not (a.role = 'owner' or t.promoted_by = me) then raise exception 'sc_err_no_rights'; end if;
    -- ограниченного повышает только тот, кто может снять ограничение (иначе он писал бы как админ, круг 4)
    if t.restricted_until is not null and t.restricted_until > now() and not public.sc_can(p_chat, me, 'ban') then raise exception 'sc_err_no_rights'; end if;
    p_rights := coalesce(p_rights, '{}'::jsonb);
    if not public.sc_json_ok(p_rights, '{"info":["boolean"],"delete":["boolean"],"ban":["boolean"],"add":["boolean"],"pin":["boolean"],"promote":["boolean"]}') then raise exception 'sc_err_generic'; end if;
    -- нельзя дать право, которого нет у себя
    ok := a.role = 'owner' or not (
      (coalesce((p_rights->>'info')::boolean, false) and not a.r_info) or
      (coalesce((p_rights->>'delete')::boolean, false) and not a.r_delete) or
      (coalesce((p_rights->>'ban')::boolean, false) and not a.r_ban) or
      (coalesce((p_rights->>'add')::boolean, false) and not a.r_add) or
      (coalesce((p_rights->>'pin')::boolean, false) and not a.r_pin) or
      (coalesce((p_rights->>'promote')::boolean, false) and not a.r_promote));
    if not ok then raise exception 'sc_err_no_rights'; end if;
    -- админ ограниченным не бывает: повысить ограниченного можно только с правом ограничивать — тогда оно снимается (круг 4)
    -- кто правит права админа, тот его и «назначил»: иначе младший админ снимал права, выданные владельцем (круг 5)
    delete from public.chat_restrictions where chat_id = p_chat and user_id = p_user;   -- повысить = снять запрет (право ограничивать проверено выше)
    update public.chat_members set role = 'admin', restricted_until = null, promoted_by = me,
      r_info = coalesce((p_rights->>'info')::boolean, false), r_delete = coalesce((p_rights->>'delete')::boolean, false),
      r_ban = coalesce((p_rights->>'ban')::boolean, false), r_add = coalesce((p_rights->>'add')::boolean, false),
      r_pin = coalesce((p_rights->>'pin')::boolean, false), r_promote = coalesce((p_rights->>'promote')::boolean, false)
      where chat_id = p_chat and user_id = p_user;
    return 'ok';
  elsif p_action = 'demote' then
    if t.role <> 'admin' then return 'ok'; end if;
    if not (a.role = 'owner' or (public.sc_can(p_chat, me, 'promote') and t.promoted_by = me)) then raise exception 'sc_err_no_rights'; end if;
    perform public.sc_demote_tree(p_chat, p_user);
    return 'ok';
  end if;
  raise exception 'sc_err_generic';
end $$;

create or replace function public.sc_leave(p_chat uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); r text;
begin
  perform 1 from public.chats where id = p_chat and kind = 'group' for update;   -- строка чата — первой, как в sc_member_action (CI3)
  perform public.sc_rate_take('leave', 20, 6);   -- выйти/войти по кругу — не бесплатные строки без конца (CJ2)
  select m.role into r from public.chat_members m join public.chats c on c.id = m.chat_id
    where m.chat_id = p_chat and m.user_id = me and c.kind = 'group';
  if r is null then raise exception 'sc_err_not_member'; end if;
  if r = 'owner' then raise exception 'sc_err_owner'; end if;
  delete from public.chat_members where chat_id = p_chat and user_id = me;
  perform public.sc_system(p_chat, me, 'left', null);
end $$;

create or replace function public.sc_group_delete(p_chat uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid();
begin
  perform public.sc_rate_take('gdel', 10, 6);   -- до любых замков (круг 52)
  perform public.sc_need_member(p_chat);   -- BN3
  if not exists(select 1 from public.chat_members m join public.chats c on c.id = m.chat_id
      where m.chat_id = p_chat and m.user_id = me and m.role = 'owner' and c.kind = 'group') then
    raise exception 'sc_err_no_rights';
  end if;
  -- порядок как у правки, реакции и удаления: строки сообщений (по id) → строка чата → лимиты по user_id (круг 47)
  perform 1 from public.messages where chat_id = p_chat order by id for update;
  -- место — одним вычитанием на человека (по user_id), а не строкой счётчика на каждое сообщение и реакцию:
  -- 20 тыс. сообщений правили одну строку 20 тыс. раз и не укладывались в 5 с (CO2)
  perform 1 from public.chats where id = p_chat for update;
  perform 1 from public.sc_quota q where q.kind = 'store' and q.user_id in (select sender_id from public.messages where chat_id = p_chat
      union select r.user_id from public.reactions r join public.messages m on m.id = r.message_id where m.chat_id = p_chat) order by q.user_id for update;
  update public.sc_quota q set n = greatest(0, q.n - x.b) from (select u, sum(b) b from (
      select m.sender_id u, octet_length(to_jsonb(m)::text) b from public.messages m where m.chat_id = p_chat and m.sender_id is not null
      union all select r.user_id, octet_length(to_jsonb(r)::text) from public.reactions r join public.messages m on m.id = r.message_id where m.chat_id = p_chat) z group by u) x
    where q.user_id = x.u and q.kind = 'store';
  perform set_config('sc.bulk', '1', true);
  delete from public.chats where id = p_chat;
  perform set_config('sc.bulk', '', true);
end $$;

-- изменение группы: название/описание/фон — право «информация», остальное — право «бан/ограничения»
create or replace function public.sc_group_update(p_chat uuid, p_patch jsonb) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); k text; w text[];
  info_keys text[] := array['title', 'about', 'bg'];
  set_keys text[] := array['p_text','p_photos','p_files','p_stickers','p_links','p_reactions','p_add','p_pin','p_info',
                           'only_admins','slow_sec','autodel_sec','autodel_scope','banned_words'];
begin
  perform public.sc_need_member(p_chat);   -- BN3: до лимита частоты и прав
  if not exists(select 1 from public.chats where id = p_chat and kind = 'group') then raise exception 'sc_err_not_member'; end if;
  perform 1 from public.chats where id = p_chat for update;   -- p_add/p_pin/p_info — тоже права: по очереди с sc_member_action (CH1); первой (CI2)
  perform public.sc_rate_take('gupd', 20, 2);   -- правки группы по кругу (круг 27, BA1)
  if not public.sc_json_ok(p_patch, '{"title":["string"],"about":["string"],"bg":["string"],"autodel_scope":["string"],"slow_sec":["int",0,86400],"autodel_sec":["int",0,31622400],
      "banned_words":["array"],"only_admins":["boolean"],"p_text":["boolean"],"p_photos":["boolean"],"p_files":["boolean"],"p_stickers":["boolean"],
      "p_links":["boolean"],"p_reactions":["boolean"],"p_add":["boolean"],"p_pin":["boolean"],"p_info":["boolean"]}') then raise exception 'sc_err_generic'; end if;
  for k in select jsonb_object_keys(p_patch) loop
    if k = any(info_keys) then
      if not public.sc_can(p_chat, me, 'info') then raise exception 'sc_err_no_rights'; end if;
    elsif k = any(set_keys) then
      if not public.sc_can(p_chat, me, 'settings') then raise exception 'sc_err_no_rights'; end if;
      -- «участники могут добавлять / закреплять / менять информацию» — дать или снять может только тот, у кого это право есть
      -- самого (владелец или r_add / r_pin / r_info): нельзя дать право, которого нет у себя (CH2). Не меняется — не проверяем (AP2)
      if k in ('p_add', 'p_pin', 'p_info') and p_patch->>k is not null
         and (p_patch->>k)::boolean is distinct from (select case k when 'p_add' then c.p_add when 'p_pin' then c.p_pin else c.p_info end from public.chats c where c.id = p_chat)
         and not exists(select 1 from public.chat_members m where m.chat_id = p_chat and m.user_id = me
                          and (m.role = 'owner' or case k when 'p_add' then m.r_add when 'p_pin' then m.r_pin else m.r_info end)) then
        raise exception 'sc_err_no_rights';
      end if;
    else
      raise exception 'sc_err_generic';
    end if;
  end loop;
  -- проверяем только то, что меняется: старое значение (до круга 19) не мешает сохранить остальное (круг 20, AP2)
  if p_patch ? 'title' and btrim(coalesce(p_patch->>'title', '')) is distinct from (select title from public.chats where id = p_chat) then
    if btrim(coalesce(p_patch->>'title', '')) = '' or char_length(btrim(p_patch->>'title')) > 64 then raise exception 'sc_err_title'; end if;
    if public.has_bidi(p_patch->>'title') then raise exception 'sc_err_bidi'; end if;
    if not public.sc_title_visible(p_patch->>'title') then raise exception 'sc_err_title'; end if;   -- BE6, BG3, BI4
    if not public.name_script_ok(p_patch->>'title') then raise exception 'sc_err_name_letters'; end if;   -- круг 28, BC3
    if public.name_reserved(p_patch->>'title') or public.name_admin_like(p_patch->>'title', me) then raise exception 'sc_err_title_taken'; end if;   -- BC4
  end if;
  if p_patch ? 'about' and public.has_bidi(p_patch->>'about')
     and nullif(left(btrim(coalesce(p_patch->>'about', '')), 300), '') is distinct from (select about from public.chats where id = p_chat) then
    raise exception 'sc_err_bidi';
  end if;
  if p_patch ? 'bg' and p_patch->>'bg' is not null
     and not exists(select 1 from public.sc_style_levels where kind = 'bg' and id = p_patch->>'bg') then
    raise exception 'sc_err_generic';
  end if;
  -- новый фон группы — только открытый на уровне того, кто его ставит (проверка 28.12)
  if p_patch ? 'bg' and p_patch->>'bg' is not null
     and p_patch->>'bg' is distinct from (select bg from public.chats where id = p_chat)
     and (select lvl from public.sc_style_levels where kind = 'bg' and id = p_patch->>'bg')
         > (select public.sc_level(xp) from public.profiles where id = me) then
    raise exception 'sc_err_locked';
  end if;
  if p_patch->>'autodel_scope' is not null and p_patch->>'autodel_scope' not in ('all', 'except_admins') then raise exception 'sc_err_generic'; end if;   -- BB7
  if p_patch ? 'banned_words' then
    if exists(select 1 from jsonb_array_elements(case when jsonb_typeof(p_patch->'banned_words') = 'array' then p_patch->'banned_words' else '[]' end) x
              where jsonb_typeof(x) <> 'string') then raise exception 'sc_err_generic'; end if;
    -- больше 200 — первые 200 по порядку, а не сырая ошибка базы (K4); null — пустой список (BB7)
    select coalesce(array_agg(v order by o), '{}') into w from (
      select left(btrim(x), 40) v, min(o) o
        from jsonb_array_elements_text(case when jsonb_typeof(p_patch->'banned_words') = 'array' then p_patch->'banned_words' else '[]' end) with ordinality t(x, o)
       where btrim(x) <> '' group by 1 order by 2 limit 200) a;
    -- запись, от которой после «на вид» ничего не остаётся (۞, одни огласовки), никогда не сработала бы — не сохраняем (CP2)
    if exists(select 1 from unnest(w) x where public.sc_ban_entries(array[x]) = '{}') then raise exception 'sc_err_banned_empty'; end if;
  end if;
  update public.chats set
    title = case when p_patch ? 'title' then btrim(p_patch->>'title') else title end,
    about = case when p_patch ? 'about' then nullif(left(btrim(coalesce(p_patch->>'about', '')), 300), '') else about end,
    bg = case when p_patch ? 'bg' then p_patch->>'bg' else bg end,
    p_text = coalesce((p_patch->>'p_text')::boolean, p_text),
    p_photos = coalesce((p_patch->>'p_photos')::boolean, p_photos),
    p_files = coalesce((p_patch->>'p_files')::boolean, p_files),
    p_stickers = coalesce((p_patch->>'p_stickers')::boolean, p_stickers),
    p_links = coalesce((p_patch->>'p_links')::boolean, p_links),
    p_reactions = coalesce((p_patch->>'p_reactions')::boolean, p_reactions),
    p_add = coalesce((p_patch->>'p_add')::boolean, p_add),
    p_pin = coalesce((p_patch->>'p_pin')::boolean, p_pin),
    p_info = coalesce((p_patch->>'p_info')::boolean, p_info),
    only_admins = coalesce((p_patch->>'only_admins')::boolean, only_admins),
    -- через numeric: 5.0 и 1e3 — целые, их пропускает sc_json_ok, а «5.0»::int — сырая ошибка базы (круг 30, BH4)
    slow_sec = coalesce((p_patch->>'slow_sec')::numeric::int, slow_sec),
    autodel_sec = coalesce((p_patch->>'autodel_sec')::numeric::int, autodel_sec),
    autodel_scope = coalesce(p_patch->>'autodel_scope', autodel_scope),
    banned_words = case when p_patch ? 'banned_words' then w else banned_words end
  where id = p_chat;
end $$;

create or replace function public.sc_pin_message(p_chat uuid, p_msg bigint) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); other uuid;
begin
  perform public.sc_need_member(p_chat);   -- BN3
  if not public.sc_can(p_chat, me, 'pin') then raise exception 'sc_err_no_rights'; end if;
  perform public.sc_rate_take('pin', 20, 2);   -- закреп по кругу не должен молотить базу (круг 27, BA1)
  -- в личке — только пока друзья и никто никого не заблокировал (круг 3)
  if exists(select 1 from public.chats where id = p_chat and kind = 'direct') then
    select user_id into other from public.chat_members where chat_id = p_chat and user_id <> me limit 1;
    if other is null or not public.sc_are_friends(me, other) then raise exception 'sc_err_not_friends'; end if;
    if public.sc_blocked_either(me, other) then raise exception 'sc_err_blocked'; end if;
  end if;
  -- закрепить можно только живое обычное сообщение: не удалённое, не служебное, не истёкшее (круг 5)
  if p_msg is not null and not exists(select 1 from public.messages where id = p_msg and chat_id = p_chat and not deleted
                                       and kind <> 'system' and (expires_at is null or expires_at > now())) then
    raise exception 'sc_err_generic';
  end if;
  update public.chats set pinned_msg_id = p_msg where id = p_chat;
end $$;

-- удалить сообщение: своё — всегда, чужое — админ с правом «удалять»
create or replace function public.sc_delete_message(p_msg bigint) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); mm public.messages;
begin
  -- уже удалено — ничего не пишем; иначе — жетон до любых замков (круг 52)
  if exists(select 1 from public.messages m where m.id = p_msg and m.deleted
            and exists(select 1 from public.chat_members k where k.chat_id = m.chat_id and k.user_id = me)) then return; end if;
  perform public.sc_rate_take('msgdel', 30, 1);
  -- порядок как у правки: строка сообщения → строка чата → лимиты (иначе sc_quota раньше чата — deadlock с отправкой, CM2)
  select * into mm from public.messages where id = p_msg for no key update;
  if mm.id is null or not exists(select 1 from public.chat_members where chat_id = mm.chat_id and user_id = me) then
    raise exception 'sc_err_not_member';
  end if;
  perform 1 from public.chats where id = mm.chat_id for no key update;
  if mm.kind = 'system' and not public.sc_can(mm.chat_id, me, 'delete') then raise exception 'sc_err_no_rights'; end if;
  if mm.sender_id is distinct from me and not public.sc_can(mm.chat_id, me, 'delete') then raise exception 'sc_err_no_rights'; end if;
  -- лимиты — по user_id, как у уборки (CO1): автор, поставившие реакции, владелец чата (снимется закреп), свой дневной
  perform 1 from public.sc_quota q where (q.kind in ('store', 'sup_store') and q.user_id in (select mm.sender_id
      union select user_id from public.reactions where message_id = p_msg
      union select owner_id from public.chats where id = mm.chat_id and pinned_msg_id = p_msg))
      or (q.kind = 'write_day' and q.user_id = me)
    order by q.user_id, q.kind for update;
  perform set_config('sc.internal', '1', true);
  update public.messages set deleted = true, body = null, media_path = null, file_name = null, file_size = null, updated_at = now()
    where id = p_msg;
  perform set_config('sc.internal', '', true);
  delete from public.reactions where message_id = p_msg;
  update public.chats set pinned_msg_id = null where id = mm.chat_id and pinned_msg_id = p_msg;
end $$;

-- реакция: то же эмодзи ещё раз — снять; другое — заменить
create or replace function public.sc_react(p_msg bigint, p_emoji text) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sc_uid(); mm public.messages; c public.chats; m public.chat_members; other uuid; cur text; res text;
begin
  -- сначала участие (через чат сообщения), потом состояние: чужой не отличит «нет такого» от «есть, но не твоё» (круг 19, AM5).
  -- Строку сообщения — сразу: потом лимиты и sc_quota, как у правки (CM2)
  select * into mm from public.messages where id = p_msg for no key update;
  select * into m from public.chat_members where chat_id = mm.chat_id and user_id = me;
  if mm.id is null or m.user_id is null then raise exception 'sc_err_not_member'; end if;
  if mm.deleted or mm.kind = 'system' or (mm.expires_at is not null and mm.expires_at <= now()) then raise exception 'sc_err_generic'; end if;
  select * into c from public.chats where id = mm.chat_id;
  select emoji into cur from public.reactions where message_id = p_msg and user_id = me;
  -- снять свою реакцию можно всегда — и старую нестандартную, и когда уже не друзья (круг 3)
  if cur = p_emoji then
    delete from public.reactions where message_id = p_msg and user_id = me; res := 'removed';
  else
    if not exists(select 1 from public.sc_emoji e where e.kind = 'reaction' and e.id = p_emoji) then raise exception 'sc_err_generic'; end if;   -- только из набора сайта
    if c.kind = 'support' and not public.sc_support_alive(c) then raise exception 'sc_err_no_user'; end if;   -- DK2
    perform public.sc_rate_take('react', 20, 1);
    if c.kind = 'direct' then
      -- в личке — только пока друзья (как и писать), и без блокировки
      select user_id into other from public.chat_members where chat_id = c.id and user_id <> me limit 1;
      if other is null or not public.sc_are_friends(me, other) then raise exception 'sc_err_not_friends'; end if;
      if public.sc_blocked_either(me, other) then raise exception 'sc_err_blocked'; end if;
    elsif m.role = 'member' and m.restricted_until is not null and m.restricted_until > now() then
      raise exception 'sc_err_restricted';   -- ограничен — свой текст, а не «реакции выключены» (круг 25, AZ2)
    elsif m.role = 'member' and not c.p_reactions then
      raise exception 'sc_err_no_reactions';
    end if;
    insert into public.reactions(message_id, user_id, emoji) values (p_msg, me, p_emoji)
      on conflict (message_id, user_id) do update set emoji = excluded.emoji, created_at = now();
    res := 'added';
  end if;
  perform set_config('sc.internal', '1', true);
  update public.messages set updated_at = now() where id = p_msg;   -- чтобы опрос увидел изменение
  perform set_config('sc.internal', '', true);
  return res;
end $$;

create or replace function public.sc_notif_seen() returns void
language sql security definer set search_path = public, pg_temp as $$
  update public.sc_notifications set seen = true where user_id = auth.uid() and not seen and kind <> 'request' and public.me_ok();
$$;

-- функции для сайта: только вошедшим
do $$
declare f text;
begin
  foreach f in array array[
    'sc_friend_request(uuid)', 'sc_friend_cancel(uuid)', 'sc_friend_accept(uuid)', 'sc_friend_decline(uuid)',
    'sc_friend_remove(uuid)', 'sc_friend_restore(uuid)', 'sc_block(uuid, boolean)', 'sc_pin_user(uuid, boolean)',
    'sc_public_stats(uuid)', 'sc_my_chats()', 'sc_mark_read(uuid)', 'sc_open_direct(uuid)', 'sc_create_group(text, uuid[])',
    'sc_group_add(uuid, uuid[])', 'sc_member_action(uuid, uuid, text, text, jsonb)', 'sc_leave(uuid)',
    'sc_group_delete(uuid)', 'sc_group_update(uuid, jsonb)', 'sc_pin_message(uuid, bigint)', 'sc_delete_message(bigint)',
    'sc_react(bigint, text)', 'sc_notif_seen()', 'sc_support_open()', 'sc_mute(uuid, boolean)', 'sc_here(uuid, boolean)',
    'sc_read_state(uuid)', 'sc_muted(uuid)', 'sc_slow_left(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke execute on function public.sc_msg_before_insert() from public, anon, authenticated;
revoke execute on function public.sc_msg_before_update() from public, anon, authenticated;
revoke execute on function public.sc_check_prefs() from public, anon, authenticated;

-- =====================================================================
-- ФОТО И ФАЙЛЫ ЧАТА: закрытый бакет `chat`, путь <chat_id>/<user_id>/<файл>
-- читать могут только участники чата, класть — только в свою папку.
-- =====================================================================
do $b$ begin
  insert into storage.buckets (id, name, public, file_size_limit)
  values ('chat', 'chat', false, 10485760)
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;
exception when others then raise notice 'chat bucket: %', sqlerrm;
end $b$;
-- без SVG/HTML: иначе такой файл открылся бы как страница на домене Supabase (проверка 28.12).
-- Сайт кладёт фото как image/jpeg, остальные файлы — как application/octet-stream.
do $b$ begin
  update storage.buckets set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'application/octet-stream', 'application/pdf', 'text/plain', 'application/zip', 'application/x-zip-compressed',
    'application/msword', 'application/vnd.ms-excel', 'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'] where id = 'chat';
exception when others then raise notice 'chat bucket: %', sqlerrm;
end $b$;

-- участник видит файл, только если на него указывает живое сообщение этого чата или файл его собственный (ещё не отправлен,
-- повтор отправки): иначе истёкшие, неотправленные и потерянные файлы видели все, и вступившие позже (BN1)
create or replace function public.sc_chat_file_ok(p_name text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.sc_is_member(public.sc_try_uuid((storage.foldername(p_name))[1]))
     and ((storage.foldername(p_name))[2] = auth.uid()::text
          or exists(select 1 from public.messages m where m.media_path = p_name and not m.deleted
                      and m.chat_id = public.sc_try_uuid((storage.foldername(p_name))[1]) and (m.expires_at is null or m.expires_at > now())));
$$;
drop policy if exists "chat files: upload own" on storage.objects;
-- путь одноразовый: под уже отправленным файлом (сообщение ещё есть, даже удалённое по сроку) другой файл не положить —
-- иначе «удалить объект и загрузить снова» подменяло файл у всех без пометки (круг 21, AQ1). Сайт каждый раз берёт новый путь.
create or replace function public.sc_chat_path_free(p_name text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select (storage.foldername(p_name))[2] = auth.uid()::text and octet_length(p_name) <= 1024   -- длинные имена ломали уборку (BT1)
     and not exists(select 1 from public.messages m where m.media_path = p_name)
     and not exists(select 1 from public.chat_paths p where p.h = md5(p_name)::uuid);   -- и после удаления сообщения (BS1)
$$;
create policy "chat files: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'chat' and (storage.foldername(name))[2] = auth.uid()::text
    and (storage.foldername(name))[1] = public.sc_try_uuid((storage.foldername(name))[1])::text   -- только как пишет база: «5C6B…» потом не открыть (CU3)
    and public.sc_can_upload(public.sc_try_uuid((storage.foldername(name))[1])) and public.sc_chat_path_free(name));
-- удалить файл может автор, а также админ чата с правом «удалять» (вместе с чужим сообщением, проверка 28.12).
-- Файл живого сообщения — только с правами sc_delete_message: участник чата и своё сообщение, или админ с правом «удалять»;
-- выгнанный не сотрёт своё отправленное фото, оставив сломанную картинку (BR2). Файл без сообщения — автор, как раньше
create or replace function public.sc_file_del_ok(p_name text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.sess_ok() and case
    when exists(select 1 from public.messages m where m.media_path = p_name and not m.deleted and (m.expires_at is null or m.expires_at > now()))
      then exists(select 1 from public.messages m join public.chat_members k on k.chat_id = m.chat_id and k.user_id = auth.uid()
                  where m.media_path = p_name and not m.deleted and (m.expires_at is null or m.expires_at > now())
                    and (m.sender_id = auth.uid() or coalesce(public.sc_can(m.chat_id, auth.uid(), 'delete'), false)))
    else (storage.foldername(p_name))[2] = auth.uid()::text
      or coalesce(public.sc_can(public.sc_try_uuid((storage.foldername(p_name))[1]), auth.uid(), 'delete'), false) end;
$$;
revoke execute on function public.sc_file_del_ok(text) from public, anon;
grant execute on function public.sc_file_del_ok(text) to authenticated;
drop policy if exists "chat files: members read" on storage.objects;
-- без подписанных ссылок (/object/sign): они работают без входа и после исключения из чата; сайт их не делает (круг 13, AA4)
-- удаление (Storage: DELETE … RETURNING) проверяет и чтение: удалить файл чужого удалённого сообщения админ с правом «удалять» может
-- список бакета (/object/list, list-v2, и по S3: GET /s3/chat?list-type=2) сайту не нужен: пусто сразу, без работы на каждый файл —
-- по операции Storage и, для старых версий без неё, по пути. Иначе сначала дешёвая проверка папки по списку моих чатов
-- (раз на запрос), дорогая sc_chat_file_ok — только для файлов моих чатов (CT1, CU1)
create policy "chat files: members read" on storage.objects for select to authenticated
  using (bucket_id = 'chat'
         and (select coalesce(current_setting('request.path', true), '') !~ '^(/storage/v1)?/(object/(sign|list[a-z0-9-]*)(/|$)|s3/[^/?]*/?(\?|$))'
                 and coalesce(current_setting('storage.operation', true), '') !~* '(^|\.)list')
         and (((storage.foldername(name))[1] in (select c::text from public.sc_my_chat_ids() c) and public.sc_chat_file_ok(name))
              or ((select coalesce(current_setting('request.method', true), '') = 'DELETE') and public.sc_file_del_ok(name))));   -- null and … звал бы её на каждую строку
drop policy if exists "chat files: delete own" on storage.objects;
create policy "chat files: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'chat' and public.sc_file_del_ok(name));
-- отметки «уже отправлено» пушей; здесь же — имена, которые уборка не смогла удалить (BT1)
create table if not exists public.push_log (key text primary key, at timestamptz not null default now());
alter table public.push_log enable row level security;
revoke all on public.push_log from anon, authenticated;
create or replace function public.sc_sweep_skip(p_name text) returns void
language sql security definer set search_path = public, pg_temp as $$
  insert into public.push_log(key, at) values ('sweepfail:' || md5(p_name), now()) on conflict (key) do update set at = now();
$$;
revoke execute on function public.sc_sweep_skip(text) from public, anon, authenticated;
grant execute on function public.sc_sweep_skip(text) to service_role;
-- файлы без живого сообщения (удалено, истекло, группа удалена, или сообщения не было) старше часа.
-- Удаляет их функция push (hw_tick) через Storage API: прямой DELETE из storage.objects Supabase запрещает.
create or replace function public.sc_orphan_files(p_limit int default 500) returns setof text
language sql stable security definer set search_path = public, pg_temp as $$
  select o.name from storage.objects o
  where o.bucket_id = 'chat' and o.created_at < now() - interval '1 hour'
    and not exists(select 1 from public.messages m where m.media_path = o.name and not m.deleted
                   and (m.expires_at is null or m.expires_at > now()))
    -- имя, которое Storage не дал удалить, неделю не предлагаем: иначе те же 500 первых застревали навсегда (BT1)
    and not exists(select 1 from public.push_log l where l.key = 'sweepfail:' || md5(o.name) and l.at > now() - interval '7 days')
  order by o.created_at limit least(greatest(coalesce(p_limit, 500), 1), 1000);
$$;
revoke execute on function public.sc_orphan_files(int) from public, anon, authenticated;
grant execute on function public.sc_orphan_files(int) to service_role;
-- сообщения с истёкшим сроком (автоудаление) стираем по-настоящему: раз в 10 минут из hw_tick, кусками (BM4).
-- Реакции уходят каскадом, закреп с такого сообщения снимаем; файлы потом уберёт sc_orphan_files
create or replace function public.sc_expired_purge(p_limit int default 500) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int; ids bigint[]; rs bigint[];
begin
  -- две уборки сразу не идут: ответы на истёкшие запирались бы накрест
  if not pg_try_advisory_xact_lock(7020, 0) then return 0; end if;
  -- отметки пушей старше 30 дней больше ничего не решают (окна — минуты, часы, день); «урок» — навсегда
  delete from public.push_log where at < now() - interval '30 days' and key !~ '^l:';
  -- уведомления старше 60 дней не нужны (заявка сама живёт в friend_requests); за раз — не больше 10 тыс. (DJ3)
  delete from public.sc_notifications where id in (select id from public.sc_notifications where created_at < now() - interval '60 days' limit 10000);
  -- журнал Supabase Auth в базе: старше суток не нужен ничему нашему (DD1); за раз — не больше 100 тыс. строк
  begin
    delete from auth.audit_log_entries where id in (select a.id from auth.audit_log_entries a where a.created_at < now() - interval '1 day' limit 100000);
  exception when others then null;   -- нет таблицы или прав — уборка остального идёт
  end;
  -- порядок как везде (CM2), всё заранее, до удаления (CO1): истёкшие сообщения (занятые — в следующий раз) → ответы
  -- на них по id → чаты по id → лимиты по user_id. Иначе удаление запирало ответы и sc_quota многих людей в порядке данных
  select array_agg(id) into ids from (select m.id from public.messages m
      where m.expires_at is not null and m.expires_at < now() - interval '1 minute'
      order by m.expires_at limit least(greatest(coalesce(p_limit, 500), 1), 2000) for update skip locked) s;
  if ids is null then return 0; end if;
  select coalesce(array_agg(id), '{}') into rs from (select r.id from public.messages r
      where r.reply_to = any(ids) and r.id <> all(ids) order by r.id for no key update) s;
  perform 1 from public.chats where id in (select chat_id from public.messages where id = any(ids) or id = any(rs)) order by id for no key update;
  perform 1 from public.sc_quota q where q.kind = 'store' and q.user_id in (
      select sender_id from public.messages where id = any(ids) or id = any(rs)
      union select user_id from public.reactions where message_id = any(ids)
      union select owner_id from public.chats where pinned_msg_id = any(ids))
    order by q.user_id for update;
  -- место — одним вычитанием на человека, как у удаления группы (CO2); у ответов — только разница от reply_to = null
  update public.sc_quota q set n = greatest(0, q.n - x.b) from (select u, sum(b) b from (
      select m.sender_id u, octet_length(to_jsonb(m)::text) b from public.messages m where m.id = any(ids) and m.sender_id is not null
      union all select r.user_id, octet_length(to_jsonb(r)::text) from public.reactions r where r.message_id = any(ids)
      union all select r.sender_id, octet_length(to_jsonb(r)::text) - octet_length(jsonb_set(to_jsonb(r), '{reply_to}', 'null')::text)
        from public.messages r where r.id = any(rs) and r.sender_id is not null) z group by u) x
    where q.user_id = x.u and q.kind = 'store';
  perform set_config('sc.bulk', '1', true);
  update public.messages set reply_to = null where id = any(rs);
  with d as (delete from public.messages where id = any(ids) returning id, chat_id),
    u as (update public.chats c set pinned_msg_id = null from d where c.id = d.chat_id and c.pinned_msg_id = d.id returning 1)
  select count(*) into n from d;
  perform set_config('sc.bulk', '', true);
  return n;
end $$;
revoke execute on function public.sc_expired_purge(int) from public, anon, authenticated;
grant execute on function public.sc_expired_purge(int) to service_role;

-- Лимиты файлов, точно и для одновременных загрузок (проверка 28.12, круг 2).
-- Storage проверяет права в транзакции, которую откатывает, а файл записывает потом отдельно —
-- поэтому считаем здесь, в той транзакции, где файл правда появляется. Загрузки считаются счётчиком,
-- а не по лежащим файлам: удалённые тоже были загрузками («20 в час» иначе обходили удалением).
create or replace function public.storage_quota() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare u uuid; sz bigint := case when new.metadata->>'size' ~ '^[0-9]{1,15}$' then (new.metadata->>'size')::bigint else 0 end;
  b record; mt text := lower(btrim(split_part(coalesce(new.metadata->>'mimetype', ''), ';', 1)));
begin
  -- Коды: Storage отвечает 4xx с нашим текстом только на 42501 (403) и 22P02 (400), на остальные — 500 без текста (круг 7)
  -- Тип и размер — по настройкам бакета, для любой записи: загрузка, замена, копия, перенос, правка metadata.
  -- Storage сам проверяет их только при загрузке (копией клали text/html в chat и PDF в avatars, круги 3–4).
  if not public.sc_upload_route_ok() then raise exception 'sc_err_generic' using errcode = '42501'; end if;   -- TUS/S3 (круг 9, S1)
  -- запись по подписанной ссылке делает сам Storage (service_role) — закрыта всем, и уже выданные ссылки тоже (круг 30, BG1)
  if new.bucket_id in ('avatars', 'chat') and coalesce(current_setting('storage.operation', true), '') in ('storage.object.sign_upload_url', 'storage.object.upload_signed') then
    raise exception 'sc_err_generic' using errcode = '42501';
  end if;
  -- имя не длиннее 1024 байт, как media_path: 4-КБ имена раздували запрос уборки до 413, и она вставала навсегда (BT1)
  if new.bucket_id in ('avatars', 'chat') and octet_length(new.name) > 1024 then raise exception 'sc_err_generic' using errcode = '22P02'; end if;
  -- чужая папка (или без входа): молча дальше, откажет политика — до проверки «путь занят», иначе по ответу узнавали,
  -- есть ли сообщение с этим путём в чужом чате (BN2). Сам Storage (is_service) проверяем дальше, как раньше
  if new.bucket_id in ('avatars', 'chat') and not public.is_service()
     and (storage.foldername(new.name))[case when new.bucket_id = 'chat' then 2 else 1 end] is distinct from auth.uid()::text then
    return new;
  end if;
  -- на файл уже есть сообщение: не заменять и не переносить никому, и Storage тоже (иначе отправленное фото подменяли, BG1)
  if exists(select 1 from public.messages m where m.media_path = any(array[case when new.bucket_id = 'chat' then new.name end,
              case when tg_op = 'UPDATE' and old.bucket_id = 'chat' then old.name end]))
     or exists(select 1 from public.chat_paths p where p.h = any(array[case when new.bucket_id = 'chat' then md5(new.name)::uuid end,
              case when tg_op = 'UPDATE' and old.bucket_id = 'chat' then md5(old.name)::uuid end])) then   -- путь уже был у сообщения (BS1)
    raise exception 'sc_err_generic' using errcode = '42501';
  end if;
  -- Пустые metadata — это проверка прав до загрузки; у настоящей записи они есть.
  if new.metadata is not null then
    select bk.allowed_mime_types, bk.file_size_limit into b from storage.buckets bk where bk.id = new.bucket_id;
    if (b.file_size_limit is not null and sz > b.file_size_limit)
       or (coalesce(cardinality(b.allowed_mime_types), 0) > 0 and not exists(select 1 from unnest(b.allowed_mime_types) a
             where lower(a) = mt or (a like '%/*' and starts_with(mt, lower(left(a, -1)))))) then
      raise exception 'sc_err_generic' using errcode = '22P02';
    end if;
    -- в avatars — только картинка до 200 КБ, даже если настройки бакета поменяют
    if new.bucket_id = 'avatars' and (sz > 204800 or mt not in ('image/jpeg', 'image/png', 'image/webp')) then
      raise exception 'sc_err_generic' using errcode = '22P02';
    end if;
  end if;
  if tg_op = 'UPDATE' then return new; end if;   -- лимиты считаем только для новых файлов
  if new.bucket_id = 'avatars' then
    u := public.sc_try_uuid((storage.foldername(new.name))[1]);
    -- чужая папка (или без входа): молча дальше, откажет политика — бан, лимиты и место чужого не узнать (круги 28–29, BC1, BE2).
    -- Сам файл Storage пишет потом без пользователя (is_service) — тогда считаем, как раньше
    if u is null or (u is distinct from auth.uid() and not public.is_service()) then return new; end if;
    if exists(select 1 from public.profiles where id = u and banned) then raise exception 'sc_err_banned' using errcode = '42501'; end if;
    if not public.quota_take(u, 'avatar_up', 1, 20, interval '1 hour') then raise exception 'sc_err_upload_rate' using errcode = '42501'; end if;
    if (select count(*) from storage.objects o where o.bucket_id = 'avatars' and (storage.foldername(o.name))[1] = u::text) >= 5 then
      raise exception 'sc_err_avatar_many' using errcode = '42501';
    end if;
  elsif new.bucket_id = 'chat' then
    u := public.sc_try_uuid((storage.foldername(new.name))[2]);
    if u is null or (u is distinct from auth.uid() and not public.is_service()) then return new; end if;   -- BC1, BE2
    -- и в момент самой записи: бан, участник ли, блок, права (запись Storage идёт без пользователя, BG1)
    perform public.sc_upload_rights(public.sc_try_uuid((storage.foldername(new.name))[1]), u);
    if not public.quota_take(u, 'chat_up', 1, 60, interval '1 hour') then raise exception 'sc_err_upload_rate' using errcode = '42501'; end if;
    if (select coalesce(sum(case when o.metadata->>'size' ~ '^[0-9]{1,15}$' then (o.metadata->>'size')::bigint else 0 end), 0)
          from storage.objects o where o.bucket_id = 'chat' and (storage.foldername(o.name))[2] = u::text and public.sc_file_counts(o.name, u)) + sz > 300000000 then
      raise exception 'sc_err_upload_full' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
-- если Storage не даёт вешать триггеры — остаются быстрые проверки в политиках (без точности при одновременных)
do $t$ begin
  drop trigger if exists aac_storage_quota on storage.objects;
  create trigger aac_storage_quota before insert or update of bucket_id, name, metadata on storage.objects for each row execute function public.storage_quota();
exception when others then raise notice 'storage trigger: %', sqlerrm;
end $t$;
-- свои данные файла (поле metadata формы / заголовок x-metadata) Storage кладёт в user_metadata без проверки — до ~1 МБ на файл.
-- Сайт их не шлёт; данные самого Storage (eTag, size, mimetype…) — ~250 байт. Имя — до 1024 байт в любом бакете: в старой базе
-- его не проверяло ничто (2,5 КБ имени — ~65 КБ с индексами, DI1). Тот же код — в hotfix-storage-meta.sql (круги 55–56, DH1)
create or replace function public.aac_storage_meta() returns trigger
language plpgsql set search_path = '' as $$
declare n jsonb := to_jsonb(new); o jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) end;   -- jsonb: в старом Storage нет user_metadata
begin
  if (o is null or n->>'name' is distinct from o->>'name') and octet_length(n->>'name') > 1024 then
    raise exception 'sc_err_generic' using errcode = '42501';   -- тот же ответ, что у правил бакетов (BT1)
  end if;
  if (o is null or n->'user_metadata' is distinct from o->'user_metadata' or n->'metadata' is distinct from o->'metadata')
     and (octet_length(coalesce((n->'user_metadata')::text, '')) > 512 or octet_length(coalesce((n->'metadata')::text, '')) > 2048) then
    raise exception 'file_meta_too_big' using errcode = '42501';
  end if;
  return new;
end $$;
revoke execute on function public.aac_storage_meta() from public, anon, authenticated;
do $t$ begin
  drop trigger if exists aac_storage_meta on storage.objects;
  create trigger aac_storage_meta before insert or update on storage.objects for each row execute function public.aac_storage_meta();
exception when others then raise notice 'storage meta trigger: %', sqlerrm;
end $t$;
-- браузер при входе пишет в auth.sessions свой User-Agent — до ~7 КБ на вход; режем до 512 байт (по границе знака)
-- и никогда не отказываем (DH3, DI2)
create or replace function public.aac_session_ua() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.user_agent := left(new.user_agent, 512);
  while octet_length(new.user_agent) > 512 loop   -- знак — до 4 байт: за шаг лишнее не больше чем вчетверо
    new.user_agent := left(new.user_agent, char_length(new.user_agent) - (octet_length(new.user_agent) - 509) / 4 - 1);
  end loop;
  return new;
end $$;
revoke execute on function public.aac_session_ua() from public, anon, authenticated;
-- каждый вход паролем оставлял строки в auth.sessions, refresh_tokens и mfa_amr_claims навсегда (на бесплатном плане
-- срока входа нет). Оставляем 20 последних входов человека (по последнему использованию), остальное уходит каскадом.
-- Вход никогда не отказывает: любая ошибка — молча, вход идёт (DJ2)
-- Занятые прямо сейчас (обновление входа) не трогаем и не ждём дольше 0,2 с: вход не задерживается и не встаёт накрест
create or replace function public.aac_session_cap() returns trigger
language plpgsql set search_path = '' as $$
declare lt text := current_setting('lock_timeout');
begin
  begin
    perform set_config('lock_timeout', '200ms', true);
    delete from auth.sessions where id in (select s.id from auth.sessions s where s.id in (select x.id from auth.sessions x
      where x.user_id = new.user_id order by coalesce(x.updated_at, x.created_at) desc nulls last, x.id desc offset 20) for update skip locked);
  exception when others then null;
  end;
  perform set_config('lock_timeout', lt, true);
  return null;
end $$;
revoke execute on function public.aac_session_cap() from public, anon, authenticated;
-- каждое обновление входа (~раз в час) — новая строка refresh_tokens; Supabase Auth сам убирает отозванные старше суток
-- только с включённой уборкой (локально выключена). Делаем то же самое для этого входа, тем же правилом (DI2)
create or replace function public.aac_token_cap() returns trigger
language plpgsql set search_path = '' as $$
declare lt text := current_setting('lock_timeout');
begin
  begin
    perform set_config('lock_timeout', '200ms', true);
    delete from auth.refresh_tokens where id in (select t.id from auth.refresh_tokens t where t.session_id = new.session_id
      and t.revoked is true and t.updated_at < now() - interval '24 hours' limit 100 for update skip locked);
  exception when others then null;
  end;
  perform set_config('lock_timeout', lt, true);
  return null;
end $$;
revoke execute on function public.aac_token_cap() from public, anon, authenticated;
do $t$ begin
  drop trigger if exists aac_session_ua on auth.sessions;
  create trigger aac_session_ua before insert or update of user_agent on auth.sessions for each row execute function public.aac_session_ua();
  drop trigger if exists aac_session_cap on auth.sessions;
  create trigger aac_session_cap after insert on auth.sessions for each row execute function public.aac_session_cap();
exception when others then raise notice 'sessions trigger: %', sqlerrm;
end $t$;
do $t$ begin
  drop trigger if exists aac_token_cap on auth.refresh_tokens;
  create trigger aac_token_cap after insert on auth.refresh_tokens for each row execute function public.aac_token_cap();
exception when others then raise notice 'refresh tokens trigger: %', sqlerrm;
end $t$;

-- аватарки, которые уже не стоят ни у кого в профиле (сменили, убрали, аккаунт удалён), старше часа.
-- Удаляет их функция push (hw_tick) через Storage API, как и файлы чата.
create or replace function public.sc_orphan_avatars(p_limit int default 500) returns setof text
language sql stable security definer set search_path = public, pg_temp as $$
  select o.name from storage.objects o
  where o.bucket_id = 'avatars' and o.created_at < now() - interval '1 hour'
    and not exists(select 1 from public.profiles p where strpos(p.avatar_url, '/avatars/' || o.name) > 0)
    and not exists(select 1 from public.push_log l where l.key = 'sweepfail:' || md5(o.name) and l.at > now() - interval '7 days')   -- BT1
  order by o.created_at limit least(greatest(coalesce(p_limit, 500), 1), 1000);
$$;
revoke execute on function public.sc_orphan_avatars(int) from public, anon, authenticated;
grant execute on function public.sc_orphan_avatars(int) to service_role;

-- =====================================================================
-- АВТОУДАЛЕНИЕ. Просроченные сообщения уже скрыты политикой чтения (expires_at).
-- Чтобы они ещё и физически стирались, включите pg_cron (бесплатно на Supabase):
--   Dashboard → Database → Extensions → pg_cron → Enable, затем выполните ОДИН раз:
--
-- select cron.schedule('sc-autodelete', '*/15 * * * *', $cron$
--   delete from public.messages where expires_at is not null and expires_at < now() - interval '1 minute';
--   delete from public.friend_requests where created_at < now() - interval '180 days';
--   delete from public.sc_notifications where seen and created_at < now() - interval '60 days';
-- $cron$);
--
-- Проверить: select * from cron.job;   Отключить: select cron.unschedule('sc-autodelete');
-- =====================================================================

-- ---------- пуш-уведомления: отметки «уже отправлено» ----------
-- Пишет только функция push (секретным ключом): каждое событие пушится один раз.

-- ---------- пуш-уведомления: защита от спама ----------
-- Каждому человеку: первые 3 пуша приходят сразу, дальше не чаще одного раза в 5 секунд.
-- push_take(получатель) возвращает, через сколько миллисекунд можно отправить (0 = сразу),
-- или -1, если очередь длиннее 2 минут (такой пуш не шлём, сообщение всё равно видно на сайте).
create table if not exists public.push_rate (
  user_id uuid primary key references auth.users on delete cascade,
  tokens real not null default 3,
  at timestamptz not null default now()
);
alter table public.push_rate enable row level security;
revoke all on public.push_rate from anon, authenticated;

create or replace function public.push_take(p_user uuid) returns integer
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  burst constant real := 3;      -- сколько пушей подряд приходят сразу
  gap   constant real := 5;      -- секунд между пушами после этого
  cap   constant real := 60;     -- длиннее очередь не держим: отложенный пуш ждёт в фоне, а у функции ~150 с (BW1)
  t real; a timestamptz; n timestamptz := clock_timestamp();
begin
  insert into public.push_rate (user_id, tokens, at) values (p_user, burst, n) on conflict (user_id) do nothing;
  select tokens, at into t, a from public.push_rate where user_id = p_user for update;
  t := least(burst, t + extract(epoch from (n - a))::real / gap) - 1;
  if t < 0 and -t * gap > cap then return -1; end if;
  update public.push_rate set tokens = t, at = n where user_id = p_user;
  if t >= 0 then return 0; end if;
  return ceil(-t * gap * 1000)::integer;
end;
$$;
revoke execute on function public.push_take(uuid) from public, anon, authenticated;
grant execute on function public.push_take(uuid) to service_role;

-- Бюджет отправителя (проверка 28.12): сколько пушей может вызвать сам человек — сообщениями (чтобы один не съел
-- лимит админов через «Поддержку») и проверочными кнопками. Те же «жетоны», что sc_rate. true = можно.
create or replace function public.push_budget(p_user uuid, p_kind text, p_burst real, p_gap real) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare t real; a timestamptz; n timestamptz := clock_timestamp();
begin
  insert into public.sc_rate (user_id, kind, tokens, at) values (p_user, p_kind, p_burst, n) on conflict (user_id, kind) do nothing;
  select tokens, at into t, a from public.sc_rate where user_id = p_user and kind = p_kind for update;
  t := least(p_burst, t + extract(epoch from (n - a))::real / p_gap);
  if t < 1 then return false; end if;
  update public.sc_rate set tokens = t - 1, at = n where user_id = p_user and kind = p_kind;
  return true;
end $$;
revoke execute on function public.push_budget(uuid, text, real, real) from public, anon, authenticated;
grant execute on function public.push_budget(uuid, text, real, real) to service_role;
-- журнал Supabase Auth в базе (DD1): «PUT /auth/v1/user», «выйти на других устройствах» по кругу писали строку навсегда
-- (сотни в секунду). Строки человека — 60 подряд, дальше 1 в 10 с; сверх этого строка просто не пишется, а само действие
-- проходит: отказ ломал бы владельцу смену пароля, пока вор шлёт пустые правки (круг 54, DE1/DF1). Смена пароля человеком
-- пишется всегда: её ограничивает правило 24 ч (отказ откатывает и строку), и по этой строке оно отличает человека от админа
create or replace function public.aac_audit_rate() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare u uuid := public.sc_try_uuid(new.payload->>'actor_id');
begin
  if u is null or new.payload->>'action' = 'user_updated_password' then return new; end if;   -- служба, система, смена пароля
  begin
    if exists(select 1 from auth.users where id = u) and not public.push_budget(u, 'auth_audit', 60, 10) then return null; end if;
  exception when others then null;   -- любой сбой здесь не должен ломать вход и регистрацию
  end;
  return new;
end $$;
revoke execute on function public.aac_audit_rate() from public, anon, authenticated;
do $a$ begin
  drop trigger if exists aac_audit_rate on auth.audit_log_entries;
  create trigger aac_audit_rate before insert on auth.audit_log_entries for each row execute function public.aac_audit_rate();
exception when others then raise notice 'audit log limit: %', sqlerrm;   -- нет таблицы или прав: журнал в базе лучше выключить (etapy.md)
end $a$;


-- =====================================================================
-- «В СЕТИ / НЕ В СЕТИ» (03.11)
-- Сайт раз в минуту отмечает «я тут», пока вкладка открыта. Чужой статус спрашивают только
-- страницы «Люди», профиль и личный чат. Заблокированные друг другу не видят статус.
-- =====================================================================
alter table public.profiles add column if not exists last_seen timestamptz;
create or replace function public.sc_seen() returns void
language sql security definer set search_path = public, pg_temp as $$
  update public.profiles set last_seen = now()
  where id = auth.uid() and not banned and (last_seen is null or last_seen < now() - interval '40 seconds');
$$;
revoke execute on function public.sc_seen() from public, anon;
grant execute on function public.sc_seen() to authenticated;
create or replace function public.sc_presence(p_ids uuid[]) returns table(id uuid, last_seen timestamptz)
language plpgsql security definer set search_path = public, pg_temp as $$
#variable_conflict use_column
begin
  -- сначала размер (сайт шлёт не больше 200), потом лёгкий лимит частоты: огромный массив стоил секунды (круг 5)
  if coalesce(cardinality(p_ids), 0) > 200 or not public.me_ok() then return; end if;
  perform public.sc_rate_take('presence', 30, 1);
  return query select p.id, p.last_seen from public.profiles p
    where p.id = any(p_ids) and p.confirmed and not public.sc_blocked_either(auth.uid(), p.id);
end $$;
revoke execute on function public.sc_presence(uuid[]) from public, anon;
grant execute on function public.sc_presence(uuid[]) to authenticated;

-- =====================================================================
-- ЛИШНИЕ ПРАВА (проверка 28.12). Supabase по умолчанию даёт anon/authenticated всё на новые таблицы,
-- в том числе TRUNCATE (он обходит RLS). Гостю (anon) таблицы напрямую не нужны вообще.
-- =====================================================================
do $$
declare t text;
begin
  for t in select c.oid::regclass::text from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') loop
    execute format('revoke truncate, references, trigger on %s from anon, authenticated', t);
    execute format('revoke all on %s from anon', t);
    -- MAINTAIN (PostgreSQL 17: VACUUM/REINDEX/блокировки) — тоже не нужно; в старых версиях такого права нет (круг 5)
    begin execute format('revoke maintain on %s from authenticated', t); exception when others then null; end;
  end loop;
  -- счётчики id гостю не нужны (круг 5)
  revoke all on all sequences in schema public from anon;
  -- функции-триггеры снаружи не нужны
  for t in select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prorettype = 'trigger'::regtype loop
    execute format('revoke execute on function %s from public, anon, authenticated', t);
  end loop;
end $$;
revoke insert, update, delete on public.progress, public.award_keys from authenticated;
-- секреты читают только функции базы и сервер (у них свои права); раньше закрывала одна RLS (круг 7)
revoke all on public.app_secrets from public, anon, authenticated;
grant delete on public.issues to authenticated;   -- удалить может только админ (политика «issues: admin deletes»)

-- Закрытый вход (выход, смена пароля) — сразу без доступа ко всему API, а не через час, когда истечёт токен:
-- PostgREST вызывает эту функцию перед каждым запросом (Supabase: Securing your API → pre-request). Одна проверка
-- на запрос вместо проверки в каждой политике (круг 14, AC1/AC2). Файлы (Storage) проверяют свои политики.
-- Любая своя ошибка — пропускаем запрос: эта функция не должна положить сайт (круг 15, AF2).
-- почему вход закрыт — сайт пишет причину словами (круг 44, CL3): заблокирован / сменили пароль (после выдачи токена) / вышли где-то ещё
create or replace function public.sess_why() returns text
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare c jsonb; u uuid;
begin
  c := nullif(current_setting('request.jwt.claims', true), '')::jsonb; u := (c->>'sub')::uuid;
  if exists(select 1 from public.profiles where id = u and banned) then return 'banned'; end if;
  begin if exists(select 1 from auth.users where id = u and banned_until > now()) then return 'banned'; end if; exception when others then null; end;
  if exists(select 1 from public.pass_changes where user_id = u and changed_at >= to_timestamp((c->>'iat')::bigint)) then return 'password'; end if;
  return 'signout';
exception when others then return 'signout';
end $$;
revoke execute on function public.sess_why() from public, anon, authenticated;
-- Один человек не занимает базу (круг 44, CP1/K19): у вошедшего не больше 4 запросов к базе сразу, у гостя — 2 на адрес.
-- Лишний сразу получает «занято» (PT429, hint busy), сайт сам повторяет его через долю секунды. Служба и SQL — без счёта
create or replace function public.api_pre_request() returns void
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare ok boolean := true; who text; n int; got boolean := false; h json;
begin
  perform pg_advisory_xact_lock_shared(7001, 0);   -- ворота установки: первым, до любой таблицы (schema.sql, начало; классы ключей — там же)
  begin ok := coalesce(public.sess_ok(), true); exception when others then ok := true; end;
  if not ok then raise exception 'session_revoked' using errcode = 'PT401', hint = public.sess_why(); end if;
  begin
    who := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role';
    if who is distinct from 'service_role' then
      who := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'; n := 4;
      if who is null then
        h := nullif(current_setting('request.headers', true), '')::json;
        who := 'ip:' || coalesce(nullif(btrim(h->>'cf-connecting-ip'), ''), btrim(substring(coalesce(h->>'x-forwarded-for', '') from '[^,]*$')), ''); n := 2;   -- как report_issue_guest: первое в XFF пишет сам браузер (CM1)
      end if;
      for i in 1..n loop
        got := pg_try_advisory_xact_lock(7010 + i, hashtext('aac_req:' || who));   -- до конца запроса; класс 7011–7014 (CR1)
        exit when got;
      end loop;
    else got := true;
    end if;
  exception when others then got := true;   -- своя ошибка не кладёт сайт
  end;
  if not got then raise exception 'busy' using errcode = 'PT429', hint = 'busy'; end if;
end $$;
-- запрос сайта не длиннее 5 с (гостя — 3 с); установка (postgres) и служба (service_role) — как были
do $$ begin
  alter role authenticated set statement_timeout = '5s';
  alter role anon set statement_timeout = '3s';
exception when others then raise notice 'statement_timeout: %', sqlerrm;
end $$;

-- Строка результата установки (круг 18, AL3): что не вышло, видно в результате Run, а не только в NOTICE
-- (SQL Editor может их не показать). Смотрим на итог в базе; чистку оформления — по отметке из её блока.
create or replace function public.setup_report() returns text
language plpgsql set search_path = public, pg_temp as $$
declare out text := ''; bad boolean := false; ok boolean; c text[]; v text;
begin
  -- каждая ✓ — проверка самого итога (круг 44, K15); отдельный запрос: нет прав на одну таблицу — ✗ только у неё
  foreach c slice 1 in array array[
    ['Напоминания', 'select exists(select 1 from pg_extension where extname = ''pg_net'') and exists(select 1 from cron.job where jobname = ''hw-remind'' and active'
      || ' and schedule = ''*/10 * * * *'' and command like ''%/functions/v1/push''''%'' and command like ''%''''action'''', ''''hw_tick''''%'' and command like ''%key = ''''cron_key''''%'')'],
    ['Аватарки', 'select exists(select 1 from storage.buckets where id = ''avatars'' and public and file_size_limit = 204800'
      || ' and (select array_agg(x order by x collate "C") from unnest(allowed_mime_types) x) = array[''image/jpeg'', ''image/png'', ''image/webp''])'],
    ['Файлы чата', 'select exists(select 1 from storage.buckets where id = ''chat'' and not public and file_size_limit = 10485760'
      || ' and (select array_agg(x order by x collate "C") from unnest(allowed_mime_types) x) = array[''application/msword'', ''application/octet-stream'', ''application/pdf'','
      || ' ''application/vnd.ms-excel'', ''application/vnd.ms-powerpoint'', ''application/vnd.openxmlformats-officedocument.presentationml.presentation'','
      || ' ''application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'', ''application/vnd.openxmlformats-officedocument.wordprocessingml.document'','
      || ' ''application/x-zip-compressed'', ''application/zip'', ''image/gif'', ''image/jpeg'', ''image/png'', ''image/webp'', ''text/plain''])'],
    -- правила Storage — ровно наши 7: лишнее правило (например, «читать всем») — ✗
    ['Правила файлов', 'select (select array_agg(policyname || ''|'' || cmd || ''|'' || array_to_string(roles, '','') order by policyname collate "C") from pg_policies where schemaname = ''storage'' and tablename = ''objects'')'
      || ' = array[''avatars: delete own|DELETE|authenticated'', ''avatars: read own|SELECT|authenticated'', ''avatars: update own|UPDATE|authenticated'', ''avatars: upload own|INSERT|authenticated'','
      || ' ''chat files: delete own|DELETE|authenticated'', ''chat files: members read|SELECT|authenticated'', ''chat files: upload own|INSERT|authenticated'']'
      || ' and not exists(select 1 from (select policyname n, coalesce(qual, '''') || coalesce(with_check, '''') e from pg_policies where schemaname = ''storage'' and tablename = ''objects'') x'
      || '   where not (x.e like ''%bucket_id = '''''' || case when x.n like ''avatars:%'' then ''avatars'' else ''chat'' end || ''''''::text%'' and x.e ~ ''(sess_ok|avatar_upload_ok|sc_can_upload|sc_chat_file_ok|sc_file_del_ok)\(''))'],
    ['Лимит файлов', 'select exists(select 1 from pg_trigger where tgname = ''aac_storage_quota'' and tgrelid = ''storage.objects''::regclass and tgenabled <> ''D'')'],
    ['Без 2FA', 'select exists(select 1 from pg_trigger where tgname = ''mfa_block'' and tgrelid = ''auth.mfa_factors''::regclass and tgenabled <> ''D'') and not exists(select 1 from auth.mfa_factors)'],
    ['Выход сразу', 'select exists(select 1 from pg_db_role_setting s join pg_roles r on r.oid = s.setrole where r.rolname = ''authenticator'' and ''pgrst.db_pre_request=public.api_pre_request'' = any(s.setconfig))'
      || ' and has_function_privilege(''anon'', ''public.api_pre_request()'', ''execute'') and has_function_privilege(''authenticated'', ''public.api_pre_request()'', ''execute'')'],
    -- функции: сайт может звать всё из списка, и ничего сверх списка и помощников политик; гостю — только две
    ['Функции', 'select not exists(select 1 from unnest(public.setup_site_fns()) f where to_regprocedure(''public.'' || f) is null or not has_function_privilege(''authenticated'', to_regprocedure(''public.'' || f), ''execute''))'
      || ' and not exists(select 1 from pg_proc p where p.pronamespace = ''public''::regnamespace and not exists(select 1 from pg_depend d where d.objid = p.oid and d.deptype = ''e'')'
      || '   and (has_function_privilege(''anon'', p.oid, ''execute'') and p.oid not in (''public.api_pre_request()''::regprocedure, ''public.report_issue_guest(jsonb)''::regprocedure)'
      || '     or has_function_privilege(''authenticated'', p.oid, ''execute'') and p.oid <> ''public.api_pre_request()''::regprocedure'
      || '       and not exists(select 1 from unnest(public.setup_site_fns()) f where to_regprocedure(''public.'' || f) = p.oid)'
      || '       and not exists(select 1 from pg_policy pol join pg_depend d on d.classid = ''pg_policy''::regclass and d.objid = pol.oid and d.refobjid = p.oid)))'],
    -- таблицы: у всех включён RLS, гость не читает и не пишет ни одну, секреты не видит никто снаружи
    ['Таблицы', 'select not exists(select 1 from pg_class c where c.relnamespace = ''public''::regnamespace and c.relkind = ''r'''
      || ' and (not c.relrowsecurity or has_table_privilege(''anon'', c.oid, ''SELECT,INSERT,UPDATE,DELETE'')))'
      || ' and not has_table_privilege(''authenticated'', ''public.app_secrets'', ''SELECT,INSERT,UPDATE,DELETE'')'],
    ['Секреты', 'select (select count(*) from public.app_secrets where key = ''invite_code'' and char_length(value) between 6 and 64 and value <> ''CHANGE-ME'') = 1'
      || ' and (select count(*) from public.app_secrets where key in (''ip_salt'', ''cron_key'') and char_length(value) >= 32) = 2'
      || ' and exists(select 1 from public.app_secrets where key = ''email_domains'' and btrim(value) <> '''')'
      || ' and exists(select 1 from public.app_secrets where key = ''session_check'')'],
    ['Оформление', 'select coalesce(current_setting(''aac.setup_cleanup'', true), '''') = '''' and not exists(select 1 from public.chats c where c.bg is not null and not exists(select 1 from public.sc_style_levels l where l.kind = ''bg'' and l.id = c.bg))']] loop
    begin execute c[2] into ok; exception when others then ok := false; end;   -- не смогли посмотреть — считаем, что не вышло
    out := out || ' ' || c[1] || ': ' || case when ok then '✓' else '✗' end;
    bad := bad or not coalesce(ok, false);
  end loop;
  -- проверка входа: выключена — ✗; самопроверка не смогла понять — так и пишем (CL1)
  begin v := (select lower(regexp_replace(value, '\s', '', 'g')) from public.app_secrets where key = 'session_check'); exception when others then v := null; end;
  if coalesce(v, '') <> 'on' then out := out || ' Проверка входа: ✗'; bad := true;
  elsif coalesce(current_setting('aac.sess_check', true), '') = 'unknown' then out := out || ' Проверка входа: не могу проверить / לא יכול לבדוק / can''t check';
  else out := out || ' Проверка входа: ✓'; end if;
  return 'Готово! База настроена.' || out || case when bad then ' — есть ✗: напиши Claude' else '' end;
end $$;

-- ---------- общий предел на человека (круг 26, K6) ----------
-- Всё, что человек хранит в базе (сообщения, черновики, реакции, профиль с prefs, свои группы, устройства),
-- — одним счётчиком 'store', не больше 50 МБ (файлы — отдельно, 300 МБ в Storage; отчёты о проблемах — свой предел).
-- И запись по кругу (черновики, профиль, группа; вставка тоже — иначе «удалить и вставить» обходило) — не больше 1 ГБ
-- в сутки ('write_day', AM1). Платит только тот, кто пишет: чужая запись (закреп участника, last_msg_at от сообщения)
-- владельцу не мешает (круг 27, BA1). Служебные столбцы (last_msg_at, xp, last_seen…) не считаем. Dashboard/служба только считаются.
-- Считаем ПОСЛЕ записи (круг 28): только то, что правда записано и прошло RLS — по отказу не узнать чужое место (BC1),
-- и гонка «удалить / вставить тот же ключ» не уводит счётчик (BC5). До записи — только «то же самое ещё раз не пишем» (BC2).
-- строка не меняется — не пишем вовсе: иначе бесплатная запись по кругу (WAL). Отдельная функция: откат на старый SQL её не трогает
-- (pub_prefs в profiles вычисляется после BEFORE-триггеров, здесь ещё пустой)
create or replace function public.zz_store_same() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if (to_jsonb(new) - 'pub_prefs') = (to_jsonb(old) - 'pub_prefs') then return null; end if;
  return new;
end $$;
create or replace function public.zz_store_acct() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare col text := tg_argv[0]; un uuid; uo uuid; bn bigint := 0; bo bigint := 0; me uuid := auth.uid(); sup boolean; sm boolean; k text := 'store';
  grow boolean := true;
  sys text[] := array['pub_prefs', 'last_msg_at', 'last_seen', 'xp', 'banned', 'confirmed', 'role'];
begin
  -- удаление группы и уборка истёкших уже вычли место сообщений и реакций разом (sc_group_delete, sc_expired_purge, CO2)
  if tg_op <> 'INSERT' and tg_table_name in ('messages', 'reactions') and current_setting('sc.bulk', true) = '1' then return null; end if;
  if tg_op = 'UPDATE' and (to_jsonb(new) - sys) = (to_jsonb(old) - sys) then return null; end if;   -- только служебное
  if tg_op <> 'DELETE' then un := public.sc_try_uuid(to_jsonb(new)->>col); bn := octet_length((to_jsonb(new) - 'pub_prefs')::text); end if;
  if tg_op <> 'INSERT' then uo := public.sc_try_uuid(to_jsonb(old)->>col); bo := octet_length((to_jsonb(old) - 'pub_prefs')::text); end if;
  -- сообщения в поддержке — своим счётчиком 'sup_store', до 10 МБ: написать о проблеме можно и при полном месте (BC6),
  -- но и туда без конца не пишут (DJ1). Удалил — место вернулось. Сам чат поддержки — без предела. Ответы админов сайта
  -- считаются (чтобы удаление вернуло точно), но без предела: они отвечают всем; снятый админ — с пределом со следующей записи
  -- Из служебных строк — только выход («вышел», «выгнал», «забанил»): иначе при полном месте не выйти и не выгнать (CG1).
  -- «Добавил», «создал» — как обычные; бесплатных выходов не больше 200 в сутки, дальше — тоже как обычные (CI1/CJ2)
  -- чат поддержки удалён целиком (Dashboard/SQL): его строки уже нет, вид оставил sc_chat_del_kind (DN2)
  sm := tg_table_name = 'messages' and (exists(select 1 from public.chats c
          where c.id = public.sc_try_uuid(coalesce(to_jsonb(new), to_jsonb(old))->>'chat_id') and c.kind = 'support')
        or (tg_op = 'DELETE' and position((to_jsonb(old)->>'chat_id') || ',' in coalesce(current_setting('sc.sup_del', true), '')) > 0));
  if sm then k := 'sup_store'; end if;
  if tg_op <> 'DELETE' then
    sup := tg_table_name = 'chats' and to_jsonb(new)->>'kind' = 'support';
    if not sup and tg_op = 'INSERT' and tg_table_name = 'messages' and to_jsonb(new)->>'kind' = 'system' and un is not null
       and coalesce(substring(to_jsonb(new)->>'body' from '"e" *: *"([a-z]+)"'), '') in ('left', 'kicked', 'banned') then
      sup := public.quota_take(un, 'sys_free', 1, 200, interval '1 day');
    end if;
  end if;
  -- правка, где сам текст не вырос: считаем точно, но не отказываем — первая правка добавляет только отметку
  -- «изменено» (~30 байт), и при полном месте не давала даже сократить сообщение (DM1)
  if tg_op = 'UPDATE' and un = uo then
    grow := octet_length((to_jsonb(new) - array['pub_prefs', 'edited_at', 'updated_at'])::text)
          > octet_length((to_jsonb(old) - array['pub_prefs', 'edited_at', 'updated_at'])::text);
  end if;
  if uo is not null and (un is distinct from uo or bn < bo) then
    update public.sc_quota set n = greatest(0, n - case when un is distinct from uo then bo else bo - bn end) where user_id = uo and kind = k;
  end if;
  if un is not null and (un is distinct from uo or bn > bo) then
    if not public.quota_take(un, k, case when un is distinct from uo then bn else bn - bo end,
                             case when me is distinct from un or sup or not grow or (sm and public.is_admin()) then 9000000000000000000 when sm then 10000000 else 50000000 end, interval '1000 years') then
      if sm then raise exception 'sc_err_sup_full'; end if;   -- своё место у поддержки — свой текст (DL3)
      raise exception 'sc_err_store_full';
    end if;
  end if;
  if tg_op <> 'DELETE' and me is not null and tg_table_name in ('drafts', 'profiles', 'chats') and not sup
     and not public.quota_take(me, 'write_day', bn, 1000000000, interval '1 day') then
    raise exception 'sc_err_write_budget';
  end if;
  if tg_op = 'DELETE' and tg_table_name = 'profiles' then delete from public.sc_quota where user_id = old.id; end if;   -- аккаунт удалён
  return null;
end $$;
-- удаление чата поддержки: вид — в настройку транзакции до каскада, сообщения вычтутся из 'sup_store' (DN2). Замков не берёт
create or replace function public.sc_chat_del_kind() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if old.kind = 'support' then perform set_config('sc.sup_del', coalesce(current_setting('sc.sup_del', true), '') || old.id::text || ',', true); end if;
  return old;
end $$;
drop trigger if exists sc_chat_del_kind on public.chats;
create trigger sc_chat_del_kind before delete on public.chats for each row execute function public.sc_chat_del_kind();
do $t$
declare x text[];
begin
  drop trigger if exists zz_store_acct on public.issues;   -- у отчётов свой предел, удалить их человек не может (BB6)
  foreach x slice 1 in array array[['messages', 'sender_id'], ['drafts', 'user_id'], ['reactions', 'user_id'],
                                   ['profiles', 'id'], ['chats', 'owner_id'], ['push_subs', 'user_id']] loop
    execute format('drop trigger if exists zz_store_acct on public.%I', x[1]);
    execute format('drop trigger if exists zz_store_same on public.%I', x[1]);
    execute format('create trigger zz_store_same before update on public.%I for each row execute function public.zz_store_same()', x[1]);
    execute format('create trigger zz_store_acct after insert or update or delete on public.%I for each row execute function public.zz_store_acct(%L)', x[1], x[2]);
  end loop;
end $t$;
-- ---------- предел частоты на прямую запись в таблицы (круг 52, DA2) ----------
-- Один жетон на запрос (на оператор, до любых замков строк), свой вид на таблицу. Записи изнутри функций сайта
-- (/rpc/…, у них свои пределы) и из других триггеров не считаем. Upsert черновика — один жетон, а не два
create or replace function public.sc_write_rate() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null or public.is_service() or pg_trigger_depth() > 1
     or coalesce(current_setting('request.path', true), '') like '/rpc/%'
     or (tg_op = 'UPDATE' and coalesce(current_setting('request.method', true), '') = 'POST') then return null; end if;
  perform public.sc_rate_take('w_' || tg_table_name, tg_argv[0]::real, tg_argv[1]::real);
  return null;
end $$;
do $t$
declare x text[];
begin
  foreach x slice 1 in array array[['drafts', 'insert or update or delete', '120', '0.5'], ['hw_done', 'insert or delete', '60', '1'],
                                   ['profiles', 'update', '60', '1'], ['issues', 'insert or update or delete', '60', '1']] loop
    execute format('drop trigger if exists sc_write_rate on public.%I', x[1]);
    execute format('create trigger sc_write_rate before %s on public.%I for each statement execute function public.sc_write_rate(%L, %L)', x[2], x[1], x[3], x[4]);
  end loop;
  -- отметка «решено» ещё раз — без записи (у остальных таблиц это делает zz_store_same выше)
  drop trigger if exists zz_store_same on public.issues;
  create trigger zz_store_same before update on public.issues for each row execute function public.zz_store_same();
end $t$;
-- счётчик по факту (каждый запуск setup — заново, так он не «уплывает»)
insert into public.sc_quota(user_id, kind, n, win)
  select u, 'store', sum(b), now() from (
    select sender_id u, octet_length(to_jsonb(m)::text) b from public.messages m where sender_id is not null
      and not exists(select 1 from public.chats c where c.id = m.chat_id and c.kind = 'support')   -- у них свой 'sup_store' (DJ1)
    union all select user_id, octet_length(to_jsonb(d)::text) from public.drafts d
    union all select user_id, octet_length(to_jsonb(r)::text) from public.reactions r
    union all select id, octet_length((to_jsonb(p) - 'pub_prefs')::text) from public.profiles p
    union all select owner_id, octet_length(to_jsonb(c)::text) from public.chats c where owner_id is not null
    union all select user_id, octet_length(to_jsonb(s)::text) from public.push_subs s) x
  group by u
  on conflict (user_id, kind) do update set n = excluded.n;
insert into public.sc_quota(user_id, kind, n, win)
  select m.sender_id, 'sup_store', sum(octet_length(to_jsonb(m)::text)), now() from public.messages m join public.chats c on c.id = m.chat_id
    where c.kind = 'support' and m.sender_id is not null group by m.sender_id
  on conflict (user_id, kind) do update set n = excluded.n;
-- админу: сколько занимает вся база (бесплатно — 500 МБ; страница админа предупреждает с 80 %)
create or replace function public.admin_db_size() returns bigint
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return pg_database_size(current_database());
end $$;

-- Функции (проверка 28.12, круг 2): снаружи можно звать только то, что зовёт сайт, и помощники политик
-- (политики выполняются с правами вошедшего). Остальное — внутреннее: например, sc_has_banned на 200 КБ текста
-- занимал базу на 3 с за вызов. Новую функцию для сайта — добавить в список.
-- список функций сайта — в одном месте: по нему права и проверка «Функции» в строке результата
create or replace function public.setup_site_fns() returns text[] language sql immutable set search_path = public, pg_temp as $f$
  select array['award(text,text,integer)', 'admin_invite_get()', 'admin_invite_set(text)', 'admin_ban(uuid,boolean)',
    'admin_people()', 'admin_issues(bigint)', 'me_profile()', 'report_issue_guest(jsonb)',
    'sc_friend_request(uuid)', 'sc_friend_cancel(uuid)', 'sc_friend_accept(uuid)', 'sc_friend_decline(uuid)',
    'sc_friend_remove(uuid)', 'sc_friend_restore(uuid)', 'sc_block(uuid,boolean)', 'sc_pin_user(uuid,boolean)',
    'sc_public_stats(uuid)', 'sc_my_chats()', 'sc_mark_read(uuid)', 'sc_open_direct(uuid)', 'sc_create_group(text,uuid[])',
    'sc_group_add(uuid,uuid[])', 'sc_member_action(uuid,uuid,text,text,jsonb)', 'sc_leave(uuid)',
    'sc_group_delete(uuid)', 'sc_group_update(uuid,jsonb)', 'sc_pin_message(uuid,bigint)', 'sc_delete_message(bigint)',
    'sc_react(bigint,text)', 'sc_notif_seen()', 'sc_support_open()', 'sc_mute(uuid,boolean)', 'sc_here(uuid,boolean)',
    'sc_seen()', 'sc_presence(uuid[])', 'admin_db_size()', 'sc_read_state(uuid)', 'sc_muted(uuid)', 'sc_slow_left(uuid)',
    -- в политиках и в вычисляемом столбце pub_prefs; sc_msg_chat — в политике прошлой версии (откат на старый SQL, круг 16 AH1)
    'me_ok()', 'sc_is_member(uuid)', 'sc_try_uuid(text)', 'sc_can_upload(uuid)',
    'sc_file_del_ok(text)', 'avatar_upload_ok()', 'profile_pub_prefs(jsonb)', 'sess_ok()', 'sc_msg_chat(bigint)']
$f$;
do $$
declare f text;
  site text[] := public.setup_site_fns();
  r record;
begin
  for f in select p.oid::regprocedure::text from pg_proc p
           where p.pronamespace = 'public'::regnamespace
             and not exists(select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  foreach f in array site loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  -- всё, что зовут политики (таблицы и Storage), — тем ролям, к которым политика относится: иначе 403 на всю таблицу
  -- (политика «для всех» — только authenticated: anon помощников не получает)
  for r in select distinct d.refobjid::regprocedure::text fn, coalesce(g.rolname, 'authenticated') rl
           from pg_policy pol join pg_depend d on d.classid = 'pg_policy'::regclass and d.objid = pol.oid and d.refclassid = 'pg_proc'::regclass
           join pg_proc p on p.oid = d.refobjid and p.pronamespace = 'public'::regnamespace
           cross join unnest(pol.polroles) x left join pg_roles g on g.oid = x
           where g.rolname in ('anon', 'authenticated') or x = 0 loop
    execute format('grant execute on function %s to %I', r.fn, r.rl);
  end loop;
  grant execute on function public.report_issue_guest(jsonb) to anon;
  grant execute on function public.api_pre_request() to anon, authenticated;   -- в том же блоке: без окна 403 при повторном запуске (AF5)
end $$;
-- K4 (закрываем семью): сырые ошибки базы классов 22 и 23 (проверка, тип, число вне диапазона, длина, null, ключ…)
-- от странного ввода — общим sc_err_generic, без строки данных в ответе. Один раз для всех, а не по полю: каждую
-- функцию сайта с параметрами и каждую функцию триггера оборачиваем в блок-перехватчик. Свои коды (одно слово:
-- sc_err_…, err_…, not_admin) проходят как есть, со всеми полями (hint — сколько ждать). Помощники политик не трогаем.
-- Повторный запуск setup пересоздаёт функции выше — и они снова оборачиваются здесь; метка aac_k4_guard — уже обёрнута.
do $w$
declare r record; head text; body text; src text;
begin
  for r in select p.oid, p.prosrc from pg_proc p join pg_language l on l.oid = p.prolang
           where p.pronamespace = 'public'::regnamespace and l.lanname = 'plpgsql' and position('aac_k4_guard' in p.prosrc) = 0
             and not exists(select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
             and ((p.pronargs > 0 and has_function_privilege('authenticated', p.oid, 'execute')
                   and not exists(select 1 from pg_depend d where d.refobjid = p.oid and d.classid = 'pg_policy'::regclass))
               or exists(select 1 from pg_trigger t where t.tgfoid = p.oid and not t.tgisinternal)) loop
    head := substring(r.prosrc from '^((\s*#[^\n]*\n)*)');   -- #variable_conflict и т. п. — только в самом начале
    body := regexp_replace(substr(r.prosrc, coalesce(length(head), 0) + 1), ';?\s*$', '');
    src := coalesce(head, '') || E'\n<<aac_k4_guard>>\nbegin\n' || body || E';\nexception when others then\n'
      || E'  if sqlstate ~ ''^2[23]'' and sqlerrm !~ ''^[a-z][a-z0-9_]*$'' then raise exception ''sc_err_generic''; end if;\n'
      -- CR4 (отдельно, можно убрать одной строкой): занято/конфликт/ресурсы (классы 40, 53, 55, 57) — «сервер занят», без номеров
      -- процессов и транзакций в details; код ошибки тот же (статус ответа не меняется)
      || E'  if sqlstate ~ ''^(40|53|55|57)'' and sqlerrm !~ ''^[a-z][a-z0-9_]*$'' then raise exception ''sc_err_busy'' using errcode = sqlstate; end if;\n'
      || E'  raise;\nend\n';
    src := replace(pg_get_functiondef(r.oid), '$function$' || r.prosrc || '$function$', '$function$' || src || '$function$');
    if position('aac_k4_guard' in src) = 0 then raise notice 'K4 guard: % not wrapped', r.oid::regprocedure; continue; end if;
    begin execute src; exception when others then raise notice 'K4 guard: % kept as is (%)', r.oid::regprocedure, sqlerrm; end;   -- setup не останавливаем
  end loop;
end $w$;
-- то же для прямой записи сайта в таблицы (REST): «не пусто» и проверки столбцов смотрим до самой записи, последним
-- триггером BEFORE (имя на zzz — после остальных, они могли поправить строку) — отказ sc_err_generic вместо сырого 23502/23514.
-- Таблицы — все, куда authenticated может писать хоть один столбец. Dashboard/SQL и функция push (service) — как раньше
create or replace function public.sc_row_guard() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare j jsonb := to_jsonb(new); a record; ok boolean;
begin
  if public.is_service() then return new; end if;
  for a in select attname from pg_attribute where attrelid = tg_relid and attnum > 0 and not attisdropped and attnotnull and attgenerated = '' loop
    if j->a.attname is null or jsonb_typeof(j->a.attname) = 'null' then raise exception 'sc_err_generic'; end if;
  end loop;
  for a in select pg_get_expr(conbin, conrelid) e from pg_constraint where conrelid = tg_relid and contype = 'c' loop
    execute format('select coalesce((%s), true) from (select ($1::%s).*) _', a.e, tg_relid::regclass) into ok using new;
    if not ok then raise exception 'sc_err_generic'; end if;
  end loop;
  return new;
end $$;
revoke execute on function public.sc_row_guard() from public, anon, authenticated;
do $g$
declare r record;
begin
  for r in select c.oid::regclass t from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
           and (has_any_column_privilege('authenticated', c.oid, 'INSERT') or has_any_column_privilege('authenticated', c.oid, 'UPDATE')) loop
    execute format('drop trigger if exists zzz_k4_row on %s', r.t);
    execute format('create trigger zzz_k4_row before insert or update on %s for each row execute function public.sc_row_guard()', r.t);
  end loop;
end $g$;
do $$ begin
  alter role authenticator set pgrst.db_pre_request = 'public.api_pre_request';
  notify pgrst, 'reload config';
exception when others then raise notice 'pre-request: % (old tokens keep working up to 1 hour)', sqlerrm;
end $$;
