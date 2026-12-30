-- =====================================================================
-- Учебный сайт: база Supabase (этап 1). Запускается один раз в SQL Editor.
-- Профили, очки, журнал проблем, аватарки. Права проверяет сама база (RLS).
-- =====================================================================

-- Установка, когда люди на сайте (круг 44, CO1): SQL Editor выполняет всё одной транзакцией. Сразу берём все таблицы,
-- которые установка меняет, одним LOCK в одном порядке (по имени). Попытка ждёт не больше 0.2 с и при неудаче отпускает всё —
-- так ни установка, ни запросы сайта не ловят deadlock; дальше ждём до 15 с. Не вышло — понятная ошибка, ничего не изменено.
do $lk$
declare ts text; nt int; t0 timestamptz := clock_timestamp(); k int := 0;
begin
  select string_agg(format('%I.%I', ns.nspname, c.relname), ', ' order by ns.nspname, c.relname), count(*) into ts, nt
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where c.relkind in ('r', 'p') and has_table_privilege(c.oid, 'UPDATE')
     and (ns.nspname = 'public' or (ns.nspname, c.relname) in (('auth', 'users'), ('auth', 'mfa_factors'), ('auth', 'sessions'), ('auth', 'refresh_tokens'),
                                                               ('storage', 'objects'), ('storage', 'buckets')));
  if ts is null then return; end if;   -- новая база: менять ещё нечего
  -- сначала «ворота»: каждый запрос сайта берёт их на входе (api_pre_request), до любой таблицы. Ждём, пока идущие
  -- закончатся, новые встают в очередь у ворот — таблицы освобождаются, и LOCK ниже не спорит с запросами сайта (круг 47)
  -- Ключи замков сайта — только парой (класс, номер), у каждого вида свой класс: ключ из ввода людей (почта, адрес) с другим
  -- не совпадёт (CR1). Storage и прочие берут ключи одним числом — с парой они не встречаются никогда (CS1).
  -- 7001 — ворота, 7002 — почта, 7011–7014 — места запросов (api_pre_request), 7020 — уборка (sc_expired_purge).
  begin
    set local lock_timeout = '10s';
    perform pg_advisory_xact_lock(7001, 0);
  exception when lock_not_available then
    raise exception 'setup: the site is busy, requests kept running for 10 s. Nothing was changed: press Run again in a minute';
  end;
  loop
    k := k + 1;
    begin
      set local lock_timeout = '200ms';
      execute 'lock table ' || ts || ' in access exclusive mode';
      set local lock_timeout = '15s';
      if k > 1 then raise notice 'setup: % tables locked after % tries (people are on the site)', nt, k; end if;
      return;
    exception when lock_not_available then
      if clock_timestamp() - t0 > interval '15 seconds' then
        raise exception 'setup: the site is busy, tables stayed locked by requests for 15 s. Nothing was changed: press Run again in a minute';
      end if;
      perform pg_sleep(0.05);
    end;
  end loop;
end $lk$;

-- Код приглашения хранится только в базе (его не видно в коде сайта).
create table if not exists public.app_secrets (key text primary key, value text not null);
alter table public.app_secrets enable row level security;  -- нет политик = никто снаружи не читает
insert into public.app_secrets(key, value) values ('invite_code', 'CHANGE-ME') on conflict (key) do nothing;
-- С каких почт можно регистрироваться (через запятую; пусто = с любых). Просьба Дениса 03.11: только gmail.com и mail.ru.
insert into public.app_secrets(key, value) values ('email_domains', 'gmail.com,mail.ru') on conflict (key) do nothing;
insert into public.app_secrets(key, value) values ('ip_salt', md5(random()::text || clock_timestamp()::text)) on conflict (key) do nothing;
create or replace function public.email_domain_ok(email text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select value from public.app_secrets where key = 'email_domains'), '') = ''
      or lower(split_part(coalesce(email, ''), '@', 2)) = any (string_to_array(replace(lower((select value from public.app_secrets where key = 'email_domains')), ' ', ''), ','));
$$;
revoke execute on function public.email_domain_ok(text) from public, anon, authenticated;
-- можно ли сменить почту на эту. Сайт её пока не зовёт (экрана смены почты нет) — снаружи закрыта (круг 3)
create or replace function public.email_domain_allowed(p_email text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select auth.uid() is not null and public.email_domain_ok(left(p_email, 320));
$$;

-- ---------- счётчики лимитов (проверка 28.12, круг 2) ----------
-- Одна строка на человека и вид лимита. Одновременные запросы встают в очередь на этой строке:
-- «проверить и добавить» больше не проскакивает лимит (было 12 сообщений о проблеме из 10, 62 файла из 60).
create table if not exists public.sc_quota (
  user_id uuid not null,
  kind text not null,
  win timestamptz not null default now(),
  n bigint not null default 0,
  primary key (user_id, kind)
);
alter table public.sc_quota enable row level security;
revoke all on public.sc_quota from anon, authenticated;
-- счётчик за окно p_win (отсчёт с первого события окна). true = уложились; строка заперта до конца транзакции.
-- shortcut: окно фиксированное — на стыке двух окон можно успеть почти 2× лимита; хватит против спама.
create or replace function public.quota_take(p_user uuid, p_kind text, p_add bigint, p_limit bigint, p_win interval) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.sc_quota(user_id, kind) values (p_user, p_kind) on conflict do nothing;
  -- WHERE перепроверяется после ожидания блокировки строки: два запроса не пройдут оба на последнем месте
  update public.sc_quota set n = case when win <= now() - p_win then 0 else n end + p_add,
                             win = case when win <= now() - p_win then now() else win end
   where user_id = p_user and kind = p_kind
     and case when win <= now() - p_win then 0 else n end + p_add <= p_limit;
  return found;
end $$;
-- только очередь: следующий запрос ждёт, пока предыдущий закончит, и потом считает уже с его строкой
create or replace function public.quota_lock(p_user uuid, p_kind text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.sc_quota(user_id, kind) values (p_user, p_kind) on conflict do nothing;
  perform 1 from public.sc_quota where user_id = p_user and kind = p_kind for update;
end $$;
-- аккаунт удалён — его счётчики тоже (оставались от удалённых). В конце транзакции: каскад удаления сам ещё пишет сюда.
-- Внешний ключ нельзя: у гостей общий нулевой id
create or replace function public.sc_quota_gone() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from public.sc_quota where user_id = old.id;
  return null;
end $$;
revoke execute on function public.sc_quota_gone() from public, anon, authenticated;
drop trigger if exists sc_quota_gone on auth.users;
create constraint trigger sc_quota_gone after delete on auth.users deferrable initially deferred for each row execute function public.sc_quota_gone();
delete from public.sc_quota q where q.user_id <> '00000000-0000-0000-0000-000000000000' and not exists(select 1 from auth.users u where u.id = q.user_id);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 64),
  avatar_url text,
  frame text not null default 'none',
  xp int not null default 0,
  role text not null default 'student' check (role in ('student','admin')),
  prefs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles: read by members" on public.profiles;
create policy "profiles: read by members" on public.profiles for select to authenticated using (true);
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- xp и role нельзя менять напрямую: только через функцию award() / админом
revoke update on public.profiles from authenticated, anon;
grant update (name, avatar_url, frame, prefs) on public.profiles to authenticated;

-- Имя: должно быть что-то видимое и не совпадать с именем админа (проверка 28.12, круг 2).
-- Сравниваем «на вид»: NFKD (𝐀, Ａ → A), без невидимых и форматных символов, без надстрочных знаков,
-- кириллица/греческий, похожие на латиницу, считаются латиницей (а → a, о → o, р → p…).
create or replace function public.name_key(p text) returns text
language sql immutable set search_path = public, pg_temp as $$
  select translate(lower(regexp_replace(normalize(coalesce(p, ''), NFKD),
    '[\s\u0001-\u001F\u007F-\u00A0\u00AD\u0300-\u036F\u0483-\u0489\u0591-\u05C7\u0600-\u0605\u0610-\u061C\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u070F\u115F\u1160\u17B4\u17B5\u180B-\u180F\u1AB0-\u1AFF\u1DC0-\u1DFF\u2000-\u200F\u2028-\u202F\u205F-\u206F\u20D0-\u20FF\u2800\u3000\u3164\uFE00-\uFE0F\uFE20-\uFE2F\uFEFF\uFFA0\uFFF0-\uFFFB\U000110BD\U000110CD\U0001BCA0-\U0001BCA3\U0001D173-\U0001D17A\U000E0000-\U000E0FFF]+', '', 'g')),
    'авекмнорстухѕіјԁԛԝүһӏɡοανρτικχυεβսօոհπ', 'abekmhopctyxsijdqwyhlgoavptikxuebuonhп');
$$;
-- письмо справа налево «переворачивает» имя на экране («отчёт<RLO>fdp.exe» выглядит как «отчётexe.pdf»): одна проверка для всего,
-- что показывается как имя или название — ник, название и описание группы, имя файла (круг 19, AM3)
create or replace function public.has_bidi(p text) returns boolean
language sql immutable as $$ select coalesce(p ~ '[\u202A-\u202E\u2066-\u2069]', false) $$;   -- LRM/RLM/ALM не опасны: их сайт просто убирает (CN1)
-- имя «на вид» без знаков и символов («Тест Админ!» = «Тест-Админ» = «Тест Админ»); цифры остаются (круг 27, BA4).
-- Диапазоны перечислены явно: не зависит от того, знает ли база буквы (локаль)
create or replace function public.name_look(p text) returns text
language sql immutable set search_path = public, pg_temp as $$
  select regexp_replace(public.name_key(p), '[!-/:-@\[-`{-~\u00A1-\u00BF\u00D7\u00F7\u02B0-\u02FF\u0374\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u2010-\u2027\u2030-\u205E\u20A0-\u20CF\u2100-\u214F\u2190-\u23FF\u2460-\u27BF\u2900-\u2BFF\u3001-\u303F\uFE30-\uFE6F\U0001F000-\U0001FAFF]+', '', 'g');
$$;
-- «Поддержка/Support/תמיכה» внутри имени или названия (похожими буквами, цифрами вместо букв, со знаками: «П0ддержка»,
-- «Техподдержка», «Support Team», «Sսpport™») — только у чата поддержки; и значок поддержки 🛟 тоже (круг 26 K1, круг 27 BA4)
create or replace function public.name_reserved(p text) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  select position('🛟' in coalesce(p, '')) > 0 or exists(select 1 from (select translate(public.name_look(p), '0134578', 'oleastb') s) x
    where position(public.name_key('поддержк') in x.s) > 0 or position('support' in x.s) > 0 or position(public.name_key('תמיכ') in x.s) > 0);
$$;
-- буквы — только из письменностей сайта (латиница, кириллица, иврит, арабский, эфиопский), и в одном слове — одна
-- (круг 28, BC3/BD5): вместо новых «похожих букв» (малые капители, чероки, ϲ, г внутри Support) — белый список.
-- Цифры, пробел, знаки, символы и эмодзи — как раньше. Диапазоны явно: не зависит от локали базы
create or replace function public.name_script_ok(p text) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  select s ~ ('^[' || l || c || h || a || e || n || ']*$')
     and s !~ ('[' || l || '][^' || l || n || ']|[' || c || '][^' || c || n || ']|[' || h || '][^' || h || n || ']|['
               || a || '][^' || a || n || ']|[' || e || '][^' || e || n || ']')
  from (select normalize(coalesce(p, ''), NFC) s,
    'A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF' l,
    '\u0401\u0404\u0406\u0407\u040E\u0410-\u044F\u0451\u0454\u0456\u0457\u045E\u0490\u0491' c,
    '\u0591-\u05C7\u05D0-\u05EA\u05EF-\u05F2' h,
    '\u0620-\u065F\u066E-\u06D5' a,
    '\u1200-\u137F' e,
    ' 0-9!-/:-@\[-`{-~\u00A1-\u00BF\u00D7\u00F7\u05F3\u05F4\u060C\u061B\u061F\u0660-\u066D\u06F0-\u06F9\u200D-\u200F\u2010-\u2027\u2030-\u205E\u20A0-\u20CF\u20E3\u2116\u2122\u2190-\u23FF\u2500-\u27BF\u2900-\u2BFF\uFE0F\U0001F000-\U0001FAFF' n) x;
$$;
-- новое имя человека — только буквы этих письменностей, пробел, дефис и апостроф (' ’ и иврит ׳): цифры, точки, знаки,
-- эмодзи и невидимые — нет (круг 44, K21). Сохранённые имена не трогаем, названия групп — по name_script_ok
create or replace function public.name_chars_ok(p text) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  -- буква и её огласовки; знаки кантилляции (U+0591–05AF) — нет; хотя бы одна буква (круг 45, CM6/CN8)
  -- иврит: до 3 огласовок на букву, 4 — если одна из них метег (יִשָּׂשכָר); арабский — до 2; татвиль — только после арабской буквы и не буква (CO3/CO4)
  with r as (select '\u05D0-\u05EA\u05EF-\u05F2'::text h, '\u05B0-\u05BC\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7'::text hp,
                    '\u0620-\u063F\u0641-\u064A\u066E\u066F\u0671-\u06D3\u06D5'::text a, '\u064B-\u065F\u0670'::text am,
                    'A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF\u0401\u0404\u0406\u0407\u040E\u0410-\u044F\u0451\u0454\u0456\u0457\u045E\u0490\u0491\u1200-\u135A'::text o,
                    normalize(coalesce(p, ''), NFC) t)
  select public.name_script_ok(p)
     and r.t ~ ('^([' || r.h || '][' || r.hp || '\u05BD]{0,4}|[' || r.a || '][' || r.am || ']{0,2}(\u0640[' || r.am || ']{0,2})*|['
                || r.o || '][\u135D-\u135F]{0,2}|[ ''’׳-])*$')
     and r.t !~ ('[' || r.hp || ']{4}') and r.t ~ ('[' || r.h || r.a || r.o || ']') from r;
$$;
-- похоже на имя админа сайта (не своё): для ника и для названия группы (круг 28, BC4)
create or replace function public.name_admin_like(p text, p_self uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.profiles a where a.role = 'admin' and a.id is distinct from p_self
                and public.name_look(a.name) = public.name_look(p) and public.name_look(a.name) <> '');
$$;
create or replace function public.name_ok(p_name text, p_self uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select char_length(coalesce(p_name, '')) between 1 and 64
     and not public.has_bidi(p_name)
     and public.name_script_ok(p_name)
     and not public.name_reserved(p_name)
     and regexp_replace(public.name_key(p_name), '[!-/:-@\[-`{-~]+', '', 'g') <> ''
     and not public.name_admin_like(p_name, p_self);
$$;
revoke execute on function public.name_ok(text, uuid), public.name_admin_like(text, uuid) from public, anon, authenticated;
revoke execute on function public.name_reserved(text), public.name_look(text), public.name_script_ok(text), public.name_chars_ok(text) from public, anon, authenticated;

-- Новый пользователь: проверка кода приглашения + профиль. Первый = админ.
create or replace function public.profile_name(p_meta jsonb, p_email text, p_id uuid) returns text
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare nm text; base text;
begin
  -- без имени — нейтральное «User xxxx», не из почты: начало адреса (с +меткой) видели бы все (круг 27, BA3/BB2)
  nm := left(coalesce(nullif(trim(p_meta->>'name'), ''), 'User ' || left(p_id::text, 4)), 64);
  -- имя не подошло — регистрацию не ломаем: «имя (2)», без невидимых символов (часть почты не показываем другим)
  if not public.name_ok(nm, p_id) then
    base := btrim(regexp_replace(nm, '[\u0001-\u001F\u007F-\u009F\u00AD\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFE00-\uFE0F\uFEFF\uFFA0\U000E0000-\U000E0FFF]+', '', 'g'));
    if regexp_replace(public.name_key(base), '[!-/:-@\[-`{-~]+', '', 'g') = '' then base := 'User'; end if;
    for i in 2..99 loop
      nm := left(base, 58) || ' (' || i || ')';
      exit when public.name_ok(nm, p_id);
    end loop;
    if not public.name_ok(nm, p_id) then nm := 'User ' || left(p_id::text, 4); end if;   -- «Поддержка (2)» тоже нельзя (круг 26)
  end if;
  return nm;
end $$;

-- один ящик Gmail — один аккаунт: точки и +метка в имени не меняют ящик, googlemail.com = gmail.com (круг 15, AE3)
create or replace function public.email_key(e text) returns text
language sql immutable set search_path = public, pg_temp as $$
  select case when split_part(lower(btrim(coalesce(e, ''))), '@', 2) in ('gmail.com', 'googlemail.com')
    then replace(split_part(split_part(lower(btrim(e)), '@', 1), '+', 1), '.', '') || '@gmail.com'
    else lower(btrim(coalesce(e, ''))) end $$;
-- считаем только подтверждённые: чужая неподтверждённая регистрация на «+метку» не запирает хозяину ящика вход
create or replace function public.gmail_taken(p_email text, p_self uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.email_key(p_email) like '%@gmail.com' and exists(select 1 from auth.users u
    where u.id <> p_self and u.email_confirmed_at is not null and public.email_key(u.email) = public.email_key(p_email));
$$;
revoke execute on function public.email_key(text), public.gmail_taken(text, uuid) from public, anon, authenticated;
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare code text; is_first boolean; nm text;
begin
  select value into code from public.app_secrets where key = 'invite_code';
  -- без учёта регистра и пробелов: телефон сам делает первую букву большой (проверка 10.12)
  if upper(btrim(coalesce(new.raw_user_meta_data->>'invite', ''))) is distinct from upper(btrim(code)) then
    raise exception 'invalid_invite' using errcode = 'PT400';   -- PTxxx: сервер входа отвечает этим кодом (400), а не 500 (круг 7)
  end if;
  if not public.email_domain_ok(new.email) then
    raise exception 'bad_email_domain' using errcode = 'PT400';
  end if;
  -- один ящик — по очереди: две одновременные регистрации «+меток» одного Gmail иначе проходили обе (круг 26, K3/AI1)
  -- длинное имя — отказ до замка почты и до разбора букв (CW1)
  if char_length(coalesce(new.raw_user_meta_data->>'name', '')) > 64 then raise exception 'bad_name' using errcode = 'PT400'; end if;
  perform pg_advisory_xact_lock(7002, hashtext(public.email_key(new.email)));
  if public.gmail_taken(new.email, new.id) then raise exception 'email_already_registered' using errcode = 'PT400'; end if;
  -- имя из регистрации — по тем же правилам, что и в профиле: без проверки в письмо и в профиль шло что угодно (круг 11, W5)
  if public.has_bidi(new.raw_user_meta_data->>'name') then raise exception 'bad_name_bidi' using errcode = 'PT400'; end if;   -- причина словами (сайт их и так убирает, CN1)
  if not public.name_chars_ok(btrim(coalesce(new.raw_user_meta_data->>'name', ''))) then
    raise exception 'bad_name_letters' using errcode = 'PT400';   -- свой текст: какие буквы можно (круг 28, BC3)
  end if;
  if char_length(coalesce(new.raw_user_meta_data->>'name', '')) > 64 or not public.name_ok(btrim(coalesce(new.raw_user_meta_data->>'name', '')), new.id) then
    raise exception 'bad_name' using errcode = 'PT400';
  end if;
  select not exists(select 1 from public.profiles) into is_first;
  nm := public.profile_name(new.raw_user_meta_data, new.email, new.id);
  -- почта не подтверждена — профиль другим не виден (иначе чужой адрес «занимал» имя в списке людей, круг 3)
  insert into public.profiles(id, name, role, confirmed)
  values (new.id, nm, case when is_first then 'admin' else 'student' end, new.email_confirmed_at is not null);
  return new;
end $$;
-- уже существующие профили остаются видны (по умолчанию true): старые записи по почте не сверяем —
-- в копии живых данных у всех email_confirmed_at пустой, сверка спрятала бы всех
alter table public.profiles add column if not exists confirmed boolean not null default true;
-- данные регистрации (имя, код) — маленькие; без предела в auth.users можно было класть мегабайты (круг 26, K6).
-- Проверяем только новое/изменённое: старые записи и служебные обновления GoTrue не трогаем
create or replace function public.meta_cap() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if (tg_op = 'INSERT' or new.raw_user_meta_data is distinct from old.raw_user_meta_data)
     and octet_length(coalesce(new.raw_user_meta_data::text, '')) > 4096 then
    raise exception 'bad_signup_data' using errcode = 'PT400';
  end if;
  -- данные человека правят по кругу (PUT /auth/v1/user) — 30 подряд, дальше 1 в 10 с на аккаунт (DD1; push_budget — в social.sql)
  if tg_op = 'UPDATE' and new.raw_user_meta_data is distinct from old.raw_user_meta_data
     and to_regprocedure('public.push_budget(uuid,text,real,real)') is not null
     and not public.push_budget(new.id, 'auth_meta', 30, 10) then
    raise exception 'too_many_updates' using errcode = 'PT429';
  end if;
  return new;
end $$;
drop trigger if exists meta_cap on auth.users;
create trigger meta_cap before insert or update of raw_user_meta_data on auth.users
  for each row execute function public.meta_cap();
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
-- подтвердил почту — профиль виден; имя берём заново из данных регистрации (сверка с админами — на этот момент)
create or replace function public.handle_user_confirmed() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if old.email_confirmed_at is null and new.email_confirmed_at is not null then
    -- по ссылке из письма: имя из регистрации мог ввести не хозяин почты (Y1) — ставим нейтральное «User xxxx».
    -- Браузер, где регистрировались, после пароля сам вернёт введённое там имя (W4); хозяин меняет имя в настройках (круг 26, K8)
    update public.profiles set confirmed = true,
           name = public.profile_name(case when old.confirmation_sent_at is not null or old.invited_at is not null
                                           then '{}'::jsonb else new.raw_user_meta_data end, new.email, new.id)
     where id = new.id and not confirmed;
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row execute function public.handle_user_confirmed();
-- Пароль, введённый до подтверждения почты, не принадлежит владельцу почты (круги 10–11, U1/W1): злоумышленник с кодом
-- регистрируется на чужую почту первым, хозяин почты подтверждает — и аккаунт оставался с паролем злоумышленника.
-- Поэтому при подтверждении пароль всегда стираем, входы отзываем и ставим метку aac_set_pass: сайт после ссылки
-- сразу просит придумать пароль. Метка снимается, когда пароль задан. Новый пароль (смена, сброс) — пуш-устройства
-- аккаунта удаляем: иначе после «взлом → сброс пароля» уведомления продолжали идти на чужое устройство (W2).
drop table if exists public.signup_repeat;
create or replace function public.signup_guard() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  -- ещё одно письмо «подтверди» на второй вариант Gmail, когда ящик уже занят: подтвердить его всё равно нельзя —
  -- отказ сразу, сайт скажет «на этот ящик уже есть аккаунт» вместо круга «отправить ещё раз» (круг 26, K9/AH3)
  if old.email_confirmed_at is null and new.email_confirmed_at is null and new.confirmation_sent_at is distinct from old.confirmation_sent_at
     and new.confirmation_sent_at is not null and public.gmail_taken(new.email, new.id) then
    raise exception 'email_already_registered' using errcode = 'PT400';
  end if;
  -- только подтверждение по письму (и по приглашению из Dashboard, круг 14 AC4): аккаунт, созданный админом
  -- сразу подтверждённым, пароль сохраняет (круг 13, AA3)
  if old.email_confirmed_at is null and new.email_confirmed_at is not null and (old.confirmation_sent_at is not null or old.invited_at is not null) then
    -- несколько «+меток» одного Gmail зарегистрировали до подтверждения: подтвердить можно только одну (AE3)
    perform pg_advisory_xact_lock(7002, hashtext(public.email_key(new.email)));   -- одновременные подтверждения — по очереди (K3/AI1)
    if public.gmail_taken(new.email, new.id) then raise exception 'email_already_registered' using errcode = 'PT400'; end if;
    new.encrypted_password := '';
    new.raw_app_meta_data := coalesce(new.raw_app_meta_data, '{}'::jsonb) || '{"aac_set_pass": true}';
    delete from public.push_subs where user_id = new.id;
    begin
      delete from auth.refresh_tokens where user_id = new.id::text;
      delete from auth.sessions where user_id = new.id;
    exception when others then null;   -- нет таблиц/прав: до подтверждения входов и так нет
    end;
  elsif coalesce(new.encrypted_password, '') <> '' and new.encrypted_password is distinct from old.encrypted_password then
    new.raw_app_meta_data := coalesce(new.raw_app_meta_data, '{}'::jsonb) - 'aac_set_pass';
    delete from public.push_subs where user_id = new.id;
  elsif old.raw_app_meta_data ? 'aac_set_pass' and not coalesce(new.raw_app_meta_data ? 'aac_set_pass', false) then
    new.raw_app_meta_data := coalesce(new.raw_app_meta_data, '{}'::jsonb) || '{"aac_set_pass": true}';   -- Supabase переписывает app_metadata следом
  end if;
  return new;
end $$;
revoke execute on function public.signup_guard() from public, anon, authenticated;
drop trigger if exists signup_guard on auth.users;
create trigger signup_guard before update on auth.users for each row execute function public.signup_guard();
-- двухфакторный вход сайт не использует: чужой, добавивший фактор с украденного входа, запер бы хозяину смену пароля
-- (insufficient_aal). Основное — выключить MFA в Dashboard (setup.html); это запасная защита (круг 13, AA1).
create or replace function public.mfa_block() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  raise exception 'mfa_disabled' using errcode = 'PT403';
end $$;
revoke execute on function public.mfa_block() from public, anon, authenticated;
-- факторы, добавленные до этой защиты, удаляем: с ними хозяин аккаунта не сменит пароль никогда (круг 14, AD2)
do $$ declare n int; begin
  delete from auth.mfa_factors;   -- вызовы (mfa_challenges) удаляются вместе с ними
  get diagnostics n = row_count;
  if n > 0 then raise notice 'mfa: % factor(s) deleted', n; end if;
exception when others then raise notice 'mfa: factors not deleted: % (check: select count(*) from auth.mfa_factors)', sqlerrm;
end $$;
do $$ begin
  drop trigger if exists mfa_block on auth.mfa_factors;
  create trigger mfa_block before insert on auth.mfa_factors for each row execute function public.mfa_block();
exception when others then raise notice 'mfa_block: % (turn MFA off in Dashboard)', sqlerrm;
end $$;
-- смена почты тоже только на разрешённую и не на чужой Gmail (смена, админ, подтверждение — всё идёт через этот UPDATE)
create or replace function public.check_email_change() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.email is distinct from old.email and not public.email_domain_ok(new.email) then
    raise exception 'bad_email_domain' using errcode = 'PT400';
  end if;
  if new.email is distinct from old.email then perform pg_advisory_xact_lock(7002, hashtext(public.email_key(new.email))); end if;   -- K3/AI1
  if new.email is distinct from old.email and public.gmail_taken(new.email, new.id) then
    raise exception 'email_already_registered' using errcode = 'PT400';
  end if;
  return new;
end $$;
drop trigger if exists check_email_change on auth.users;
create trigger check_email_change before update of email on auth.users
  for each row execute function public.check_email_change();
-- отказ уже при запросе (круг 2) убран: ошибка базы сбрасывала частотный лимит GoTrue и письма уходили каждый раз (круг 5).
-- Отказ остаётся при подтверждении (check_email_change выше). Так же и для чужого Gmail: письмо GoTrue шлёт до записи в базу.
drop trigger if exists check_email_change_req on auth.users;
drop function if exists public.check_email_change_req();

-- Очки: за каждый ключ один раз. Сколько очков — решает база, не браузер.
create table if not exists public.progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  key text not null check (char_length(key) <= 200),
  points int not null,
  created_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.progress enable row level security;
drop policy if exists "progress: read own" on public.progress;
create policy "progress: read own" on public.progress for select to authenticated using (user_id = auth.uid());

create or replace function public.award(p_key text, p_kind text default null, p_level int default 0) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare pts int; fam text; new_xp int; lv int;
begin
  if auth.uid() is null then raise exception 'no_session'; end if;
  if exists(select 1 from public.profiles where id = auth.uid() and banned) then raise exception 'banned'; end if;
  fam := split_part(p_key, ':', 1);
  if fam not in ('read', 'download', 'solve') then raise exception 'bad_key'; end if;
  if char_length(p_key) > 200 or not public.award_key_ok(p_key) then raise exception 'bad_key'; end if;
  -- уровень задачи берём из списка (setup.html), p_level из браузера не используем (проверка 28.12).
  -- shortcut: «с подсказкой или без» всё ещё сообщает браузер; честно проверить это можно только на сервере.
  select k.lvl into lv from public.award_keys k where k.key = p_key;
  lv := least(greatest(coalesce(lv, 0), 0), 3);
  pts := case
    when fam = 'read' then 10
    when fam = 'download' then 5
    when fam = 'solve' and coalesce(p_kind, 'solve') = 'solve' then 20 + 5 * lv
    when fam = 'solve' and p_kind = 'solve_hint' then 10 + 5 * lv
    else 0 end;
  if pts = 0 then raise exception 'bad_kind'; end if;
  if exists(select 1 from public.progress where user_id = auth.uid() and key = p_key) then
    return json_build_object('added', 0, 'xp', (select xp from public.profiles where id = auth.uid()));
  end if;
  perform public.sc_rate_take('award', 30, 2);   -- 30 подряд, дальше 1 в 2 с (sc_rate_take — в social.sql)
  insert into public.progress(user_id, key, points) values (auth.uid(), p_key, pts) on conflict do nothing;
  if not found then
    select xp into new_xp from public.profiles where id = auth.uid();
    return json_build_object('added', 0, 'xp', new_xp);
  end if;
  -- не больше 1000 очков в сутки: очки «без работы» (тысячи ключей подряд) иначе копились без конца (круг 26, K2).
  -- Ошибка откатывает и запись в progress: сайт отложит эти очки и пришлёт позже.
  if not public.quota_take(auth.uid(), 'xp_day', pts, 1000, interval '1 day') then raise exception 'xp_day_limit'; end if;
  update public.profiles set xp = xp + pts where id = auth.uid() returning xp into new_xp;
  return json_build_object('added', pts, 'xp', new_xp);
end $$;
grant execute on function public.award(text, text, int) to authenticated;

-- Журнал проблем (кнопка «Проверить» не справилась, ошибки страницы) — видит только админ.
create table if not exists public.issues (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid() references public.profiles(id) on delete set null,
  info jsonb not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists issues_user on public.issues(user_id) where user_id is not null;   -- удаление аккаунта и «мои сообщения» без полного прохода (CO2)
alter table public.issues enable row level security;
drop policy if exists "issues: anyone signed in can report" on public.issues;
create policy "issues: anyone signed in can report" on public.issues for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "issues: reporter sees own" on public.issues;
create policy "issues: reporter sees own" on public.issues for select to authenticated using (user_id = auth.uid());
drop policy if exists "issues: admin reads" on public.issues;
create policy "issues: admin reads" on public.issues for select to authenticated
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
-- ручная заявка — та, что человек написал сам (форма «Сообщить о проблеме» на сайте и на экране входа). Новый ручной вид — добавить сюда
-- и в MANUAL_TYPES функции push (тест push-hw сверяет списки)
create or replace function public.issue_manual(p jsonb) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  select coalesce(jsonb_typeof(p) = 'object' and p->>'type' = any(array['user', 'guest']), false);
$$;
revoke execute on function public.issue_manual(jsonb) from public, anon, authenticated;
-- список для админа: без картинок и html (было ~36 МБ за раз), одно сообщение — целиком (круг 3)
create or replace function public.admin_issues(p_id bigint default null) returns json
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_id is not null then
    return (select row_to_json(x) from (select i.id, i.info, i.resolved, i.created_at, p.name as who
      from public.issues i left join public.profiles p on p.id = i.user_id where i.id = p_id) x);
  end if;
  -- ручные заявки (issue_manual: и вошедших, и гостей) никогда не прячем, нерешённые — первыми (на них приходит пуш, BO1, BQ1);
  -- дальше нерешённые, потом решённые. Автоматические ошибки — не больше 5 самых новых от одного человека,
  -- hidden — сколько ещё нерешённых скрыто: иначе один аккаунт
  -- вытеснял из 200 все чужие (BM1). Человек — это user_id; гость — адрес и email; ни того, ни другого — заявка сама по себе (BO2)
  return (select coalesce(json_agg(to_jsonb(x) - 'ord' order by x.ord), '[]'::json) from (
    -- без html, картинок и любых полей длиннее 2 КБ (сообщение пишет кто угодно, поля любые); heavy — догрузить целиком
    select i.id, l.info, i.resolved, i.created_at, p.name as who, l.info is distinct from i.info as heavy,
      case when jsonb_typeof(i.info) = 'object' and i.info ? 'images' then case when jsonb_typeof(i.info->'images') = 'array' then jsonb_array_length(i.info->'images') else 0 end end as img_n,
      case when not i.man and i.rn = 1 and i.nu > 5 then i.nu - 5 end as hidden,
      row_number() over (order by (i.man and not i.resolved) desc, i.resolved, i.created_at desc, i.id desc) as ord
    from (select i.*, row_number() over w as rn, count(*) filter (where not i.resolved) over (partition by i.who_key, i.man) as nu from
            (select i.*, public.issue_manual(i.info) as man,
                    case when i.user_id is not null then 'u:' || i.user_id
                         when i.src is not null then 'g:' || i.src || ':' || coalesce(case when jsonb_typeof(i.info) = 'object' then i.info->>'email' end, '')
                         else 'i:' || i.id end as who_key
               from public.issues i) i
          window w as (partition by i.who_key, i.man order by i.resolved, i.created_at desc, i.id desc)) i
    left join public.profiles p on p.id = i.user_id
    cross join lateral (select case when jsonb_typeof(i.info) = 'object'
        then (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(i.info) e where e.key not in ('html', 'images') and octet_length(e.value::text) <= 2000)
        when octet_length(i.info::text) <= 2000 then i.info end as info) l
    where i.man or i.rn <= 5
    order by ord limit 200) x);
end $$;
drop policy if exists "issues: admin deletes" on public.issues;
create policy "issues: admin deletes" on public.issues for delete to authenticated
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "issues: admin updates" on public.issues;
create policy "issues: admin updates" on public.issues for update to authenticated
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Аватарки: публичное чтение, запись только в свою папку <user_id>/...
do $b$ begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('avatars', 'avatars', true, 204800, array['image/jpeg','image/png','image/webp'])
  on conflict (id) do nothing;
exception when others then raise notice 'avatars bucket: %', sqlerrm;
end $b$;
-- вход, закрытый на сервере (смена пароля, «выйти»), без доступа сразу, а не через час, когда истечёт токен (круг 13, AA2).
-- Сайт не должен упасть из-за этой проверки (круг 15, AF2): один выключатель app_secrets.session_check:
-- 'on'; 'off' — выключил хозяин; 'off (self-test …)' — выключила проверка при установке, причина в скобках.
-- Регистр и любые пробелы/переводы строк не важны (круг 17, AJ2).
-- нет прав, Supabase прячет строки auth.sessions (таблица «пустая») или любая ошибка — пускаем.
insert into public.app_secrets(key, value) values ('session_check', 'on') on conflict (key) do nothing;   -- выбор хозяина не трогаем
create or replace function public.sess_ok() returns boolean
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare sid text;
begin
  if coalesce((select lower(regexp_replace(value, '\s', '', 'g')) ~ '^off($|\()' from public.app_secrets where key = 'session_check'), false) then return true; end if;
  sid := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'session_id';
  if sid is null or sid !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     or not coalesce(has_table_privilege(to_regclass('auth.sessions'), 'select'), false) then return true; end if;
  return exists(select 1 from auth.sessions where id = sid::uuid) or not exists(select 1 from auth.sessions);
exception when others then return true;
end $$;
revoke execute on function public.sess_ok() from public, anon;
grant execute on function public.sess_ok() to authenticated;   -- зовут политики Storage (круг 14)
-- проверка при установке — с правами владельца sess_ok: видит ли он все строки auth.sessions. Не видит — выключатель в 'off (self-test: …)'.
-- Сколько строк на самом деле — по счёту без владельца (postgres в Supabase обходит RLS) и живым refresh_tokens.
-- Входы/выходы во время установки сдвигают счёт на единицу (круг 17, AI3): выключаем, только если расхождение
-- держится во всех 5 повторах. Причина пишется в само значение: SQL Editor может не показать NOTICE (AJ4).
do $$
declare own text := (select proowner::regrole::text from pg_proc where oid = 'public.sess_ok()'::regprocedure);
  can boolean; n_own bigint; n_ref bigint; n_rec bigint; why text; i int;
begin
  perform set_config('aac.sess_check', '', false);
  for i in 1..5 loop
    why := null; n_ref := 0; n_own := null;
    -- сначала эталон, потом счёт владельца: вход между ними только прибавляет владельцу
    begin n_ref := (select count(*) from auth.sessions); exception when others then null; end;
    begin n_ref := greatest(n_ref, (select count(distinct session_id) from auth.refresh_tokens where not revoked)); exception when others then null; end;
    begin execute format('set local role %s', own); exception when others then null; end;   -- не вышло — проверяем как есть
    can := coalesce(has_table_privilege(to_regclass('auth.sessions'), 'select'), false);
    if can then n_own := (select count(*) from auth.sessions); end if;
    reset role;
    if not can then why := format('%s has no SELECT on auth.sessions', own); exit;   -- права не «скачут»: повтор не нужен
    elsif n_own = 0 and n_ref > 0 then why := format('%s sees none of %s rows in auth.sessions (RLS), the check cannot work', own, n_ref);
    elsif n_own < n_ref then why := format('%s sees %s of %s rows in auth.sessions (RLS), live sessions could be refused', own, n_own, n_ref);
    else exit;
    end if;
    perform pg_sleep(0.2);
  end loop;
  if why is not null then
    update public.app_secrets set value = format('off (self-test %s: %s)', current_date, why) where key = 'session_check';
    raise notice 'session check turned OFF: %. Closed sessions keep working until the token ends (up to 1 hour).', why;
  elsif n_own = 0 then
    -- сверяем со входами за 10 минут: сессий не видно ни при входах, ни без них — проверить нечем (строка результата: «не могу проверить», CL1)
    begin n_rec := (select count(*) from auth.users where last_sign_in_at > now() - interval '10 minutes'); exception when others then n_rec := null; end;
    perform set_config('aac.sess_check', 'unknown', false);
    raise notice 'session check: auth.sessions looks empty (% sign-ins in the last 10 minutes), cannot tell if it is readable; while it looks empty the check lets everyone in.', coalesce(n_rec::text, '?');
  end if;
  if why is null and (select lower(regexp_replace(value, '\s', '', 'g')) from public.app_secrets where key = 'session_check') = 'off' then
    raise notice 'session check is OFF: old tokens work up to 1 hour after a password change. On: update public.app_secrets set value = ''on'' where key = ''session_check'';';
  end if;
exception when others then
  reset role;
  update public.app_secrets set value = format('off (self-test %s: failed: %s)', current_date, sqlerrm) where key = 'session_check';
  raise notice 'session check: self-test failed (%), turned OFF', sqlerrm;
end $$;
-- защита от спама (04.11): в папке аватарок одного человека не больше 5 файлов
-- (сайт кладёт новую и сразу удаляет старую), и не больше 20 загрузок в час.
-- Это быстрая проверка; точный подсчёт (и одновременные загрузки) — в триггере storage_quota (social.sql).
-- Загрузка только обычным запросом (как на сайте). Незаконченные загрузки по частям (TUS /upload/resumable, S3 multipart)
-- в базе не видны и в лимиты не попадают: 70 начатых по 10 МБ при лимите 60 (круг 9, S1). Ключ service_role (панель) — можно.
-- И подписанная ссылка на загрузку (upload/sign): по ней 2 часа пишет сам Storage, и после бана и выхода (круг 30, BG1).
create or replace function public.sc_upload_route_ok() returns boolean
language sql stable set search_path = public, pg_temp as $$
  select coalesce(auth.role(), '') not in ('authenticated', 'anon')
      or not (coalesce(current_setting('storage.operation', true), '') ~ '^storage\.(tus|s3)\.|^storage\.object\.(sign_upload_url|upload_signed)$'
              or coalesce(current_setting('request.path', true), '') ~ '^(/storage/v1)?/(upload/resumable|s3|object/upload/sign)(/|$)');   -- только начало пути, не папки в имени файла (круг 10)
$$;
-- plpgsql: me_ok и banned появляются ниже по файлу
create or replace function public.avatar_upload_ok() returns boolean
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null or not public.sess_ok() or not public.sc_upload_route_ok() then return false; end if;
  -- причина — своим кодом, как в чате (круг 26, K7)
  if not public.me_ok() then raise exception 'sc_err_banned' using errcode = '42501'; end if;
  if (select count(*) from storage.objects o where o.bucket_id = 'avatars'
        and (storage.foldername(o.name))[1] = auth.uid()::text) >= 5 then
    raise exception 'sc_err_avatar_many' using errcode = '42501';   -- 5 лежат: старые убираются сами (свой текст, BA7)
  end if;
  if (select count(*) from storage.objects o where o.bucket_id = 'avatars'
        and (storage.foldername(o.name))[1] = auth.uid()::text and o.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'sc_err_upload_rate' using errcode = '42501';
  end if;
  return true;
end $$;
revoke execute on function public.avatar_upload_ok() from public, anon;
grant execute on function public.avatar_upload_ok() to authenticated;
drop policy if exists "avatars: upload own" on storage.objects;
create policy "avatars: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and public.avatar_upload_ok());
drop policy if exists "avatars: update own" on storage.objects;
create policy "avatars: update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and (select public.sess_ok()));
drop policy if exists "avatars: delete own" on storage.objects;
create policy "avatars: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and (select public.sess_ok()));
-- без SELECT Storage не даёт удалить файл: старые аватарки копились, после 5 смен фото не менялось (проверка 28.12)
drop policy if exists "avatars: read own" on storage.objects;
create policy "avatars: read own" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and (select public.sess_ok()));   -- закрытый вход: круг 14, AC2
-- типы файлов — и для бакета, созданного раньше (если Storage не даёт менять бакет из SQL — выставить в Dashboard)
do $b$ begin
  update storage.buckets set allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'avatars';
exception when others then raise notice 'avatars bucket: %', sqlerrm;
end $b$;

-- Пуш-уведомления: подписки устройств. Одно устройство (браузер) = одна строка.
-- Отправляет их функция supabase/functions/push (ключи VAPID она создаёт сама и хранит в app_secrets).
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  lang text not null default 'he',
  ua text,
  created_at timestamptz not null default now()
);
create index if not exists push_subs_user on public.push_subs(user_id);   -- CO2
alter table public.push_subs enable row level security;
drop policy if exists "push: own insert" on public.push_subs;
create policy "push: own insert" on public.push_subs for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "push: own update" on public.push_subs;
create policy "push: own update" on public.push_subs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "push: own read" on public.push_subs;
create policy "push: own read" on public.push_subs for select to authenticated using (user_id = auth.uid());
drop policy if exists "push: own delete" on public.push_subs;
create policy "push: own delete" on public.push_subs for delete to authenticated using (user_id = auth.uid());
-- сайт пишет подписки только через функцию push (service_role): старый токен после смены пароля
-- не вернёт своё устройство прямым POST /rest/v1/push_subs (круг 13, AA2)
revoke insert, update, delete on public.push_subs from anon, authenticated;
-- адрес устройства — в одном виде, как его даёт браузер и принимает функция push: схема и хост строчными, без «#…»,
-- без запроса и «/» в конце (кроме WNS: …/w/?token=…), без «//» (круги 30–31, BG4, BI2). Вариант, чей каноничный адрес
-- уже есть (чужой — подложенная копия, свой — дубль), удаляем; остальные переименовываем. Повтор ничего не меняет.
-- shortcut: «%62» вместо «b» здесь не раскодируем — такие копии функция больше не принимает; чистить вручную, если найдутся
do $n$ declare dropped int; moved int; begin
  drop table if exists pg_temp.aac_ps;
  create temp table aac_ps on commit drop as
    select e, n from (
      select endpoint e, case when h ~ 'notify\.windows\.com$' then h || regexp_replace(r, '\?$', '')
                              else h || regexp_replace(regexp_replace(regexp_replace(r, '\?.*$', ''), '/{2,}', '/', 'g'), '/+$', '') end n
      from (select endpoint, lower(substring(endpoint from '^[^:/?#]+://[^/?#]*')) h,
                   regexp_replace(substring(endpoint from '^[^:/?#]+://[^/?#]*(.*)$'), '#.*$', '') r from public.push_subs) a) b
    where n is not null and n <> e;
  delete from public.push_subs s using aac_ps x where s.endpoint = x.e and exists(select 1 from public.push_subs y where y.endpoint = x.n);
  get diagnostics dropped = row_count;
  update public.push_subs s set endpoint = x.n from (select distinct on (n) e, n from aac_ps order by n, e) x
    where s.endpoint = x.e and not exists(select 1 from public.push_subs y where y.endpoint = x.n);
  get diagnostics moved = row_count;
  delete from public.push_subs s using aac_ps x where s.endpoint = x.e and exists(select 1 from public.push_subs y where y.endpoint = x.n);
  get diagnostics moved = row_count;   -- второй вариант того же адреса, когда первый уже переименован
  dropped := dropped + moved;
  if dropped > 0 then raise notice 'push_subs: % duplicate device addresses removed', dropped; end if;
exception when others then raise notice 'push_subs endpoints: %', sqlerrm;
end $n$;

-- ---------- админка: код приглашения и бан ----------
-- banned меняет только админ (через admin_ban); сам человек его поменять не может (update разрешён только на name, avatar_url, frame, prefs).
alter table public.profiles add column if not exists banned boolean not null default false;

create or replace function public.me_ok() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.profiles where id = auth.uid() and not banned) and public.sess_ok();
$$;
-- запись без пользователя: SQL Editor, Dashboard, pg_cron, функция push (service_role). Тогда проверки «за человека»
-- в триггерах не делаем (иначе правка в Dashboard падала, круг 4). Браузер сюда не попадает: у него роль anon/authenticated.
create or replace function public.is_service() returns boolean
language sql stable set search_path = public, pg_temp as $$
  select auth.uid() is null and coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated');
$$;
revoke execute on function public.is_service() from public, anon, authenticated;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin' and not banned) and public.sess_ok();
$$;

create or replace function public.admin_invite_get() returns text
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return (select value from public.app_secrets where key = 'invite_code');
end $$;

create or replace function public.admin_invite_set(p_code text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare c text := trim(coalesce(p_code, ''));
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if char_length(c) < 6 or char_length(c) > 64 then raise exception 'bad_invite'; end if;
  perform public.sc_rate_take('admin', 30, 1);   -- запись админа — тоже с пределом (круг 52; функция — в social.sql)
  update public.app_secrets set value = c where key = 'invite_code' and value is distinct from c;
end $$;

-- Бан: человек больше не может войти (Supabase Auth: banned_until), его вход на всех устройствах сбрасывается,
-- а база отказывает ему во всём (me_ok). Разбан возвращает всё как было. Себя и других админов забанить нельзя.
create or replace function public.admin_ban(p_user uuid, p_on boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare on_ boolean := coalesce(p_on, true);
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_user = auth.uid() then raise exception 'ban_self'; end if;
  if exists(select 1 from public.profiles where id = p_user and role = 'admin') then raise exception 'ban_admin'; end if;
  if not exists(select 1 from public.profiles where id = p_user) then raise exception 'not_found'; end if;   -- повторный бан ничего не пишет (BC2)
  perform public.sc_rate_take('admin', 30, 1);   -- круг 52
  update public.profiles set banned = on_ where id = p_user;
  if on_ then delete from public.push_subs where user_id = p_user; end if;
  begin
    update auth.users set banned_until = case when on_ then '2999-12-31'::timestamptz else null end where id = p_user;
    if on_ then delete from auth.sessions where user_id = p_user; end if;
  exception when others then null;   -- если нет доступа к auth — всё равно действует запрет в базе (me_ok)
  end;
end $$;

-- забаненный не пишет о проблемах и не получает очки
drop policy if exists "issues: anyone signed in can report" on public.issues;
create policy "issues: anyone signed in can report" on public.issues for insert to authenticated with check (user_id = auth.uid() and (select public.me_ok()));
-- админ — ещё и me_ok(): не забанен и вход не закрыт (раньше смотрели только role, круг 14 AC1)
drop policy if exists "issues: admin reads" on public.issues;
create policy "issues: admin reads" on public.issues for select to authenticated
  using ((select public.me_ok()) and exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "issues: admin deletes" on public.issues;
create policy "issues: admin deletes" on public.issues for delete to authenticated
  using ((select public.me_ok()) and exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "issues: admin updates" on public.issues;
create policy "issues: admin updates" on public.issues for update to authenticated
  using ((select public.me_ok()) and exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
-- и не меняет профиль, не подписывает устройства на пуши (токен живёт ещё до часа после бана, проверка 28.12)
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and (select public.me_ok()));
drop policy if exists "push: own insert" on public.push_subs;
create policy "push: own insert" on public.push_subs for insert to authenticated with check (user_id = auth.uid() and (select public.me_ok()));
drop policy if exists "push: own update" on public.push_subs;
create policy "push: own update" on public.push_subs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and (select public.me_ok()));

-- забаненный со старым токеном видит только себя (проверка 28.12, круг 2)
drop policy if exists "profiles: read by members" on public.profiles;
-- (select …) — один раз на запрос, а не на каждую строку (в me_ok теперь ещё проверка входа, круг 13)
create policy "profiles: read by members" on public.profiles for select to authenticated using (id = auth.uid() or (confirmed and (select public.me_ok())));

-- ---------- что из профиля видят другие (проверка 28.12) ----------
-- Другим видны только эти столбцы; last_seen (в сети ли) — только через sc_presence, где учтена блокировка.
-- Из prefs другим нужны только титул и стили ника/сообщений: их копию база держит в pub_prefs.
create or replace function public.profile_pub_prefs(p jsonb) returns jsonb
language sql immutable set search_path = public, pg_temp as $$
  select jsonb_strip_nulls(jsonb_build_object('title', p->'title', 'nickStyle', p->'nickStyle', 'bubbleStyle', p->'bubbleStyle'));
$$;
alter table public.profiles add column if not exists pub_prefs jsonb generated always as (public.profile_pub_prefs(prefs)) stored;
revoke select, insert, delete on public.profiles from anon, authenticated;
grant select (id, name, avatar_url, frame, xp, role, created_at, pub_prefs) on public.profiles to authenticated;
-- свой профиль целиком
create or replace function public.me_profile() returns json
language sql stable security definer set search_path = public, pg_temp as $$
  select row_to_json(p) from public.profiles p where p.id = auth.uid();
$$;
-- список людей для админки (с баном)
create or replace function public.admin_people() returns json
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return (select coalesce(json_agg(x order by x.created_at), '[]'::json) from (
    select id, name, role, banned, xp, avatar_url, frame, created_at from public.profiles) x);
end $$;
revoke execute on function public.me_profile(), public.admin_people() from public, anon;
grant execute on function public.me_profile(), public.admin_people() to authenticated;

revoke execute on function public.me_ok(), public.is_admin(), public.admin_invite_get(), public.admin_invite_set(text), public.admin_ban(uuid, boolean) from public, anon;
-- is_admin() сайт не зовёт (круг 4): только внутри функций
revoke execute on function public.is_admin() from authenticated;
grant execute on function public.me_ok(), public.admin_invite_get(), public.admin_invite_set(text), public.admin_ban(uuid, boolean) to authenticated;

-- ---------- черновики задач: перенос между устройствами ----------
-- Каждый видит и меняет только свои черновики. Не больше 500 черновиков и ~400 КБ на один.
create table if not exists public.drafts (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  key text not null check (char_length(key) between 1 and 200),
  data jsonb not null check (octet_length(data::text) <= 400000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.drafts enable row level security;
drop policy if exists "drafts: own read" on public.drafts;
create policy "drafts: own read" on public.drafts for select to authenticated using (user_id = auth.uid());
drop policy if exists "drafts: own insert" on public.drafts;
create policy "drafts: own insert" on public.drafts for insert to authenticated with check (user_id = auth.uid() and (select public.me_ok()));
drop policy if exists "drafts: own update" on public.drafts;
create policy "drafts: own update" on public.drafts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and (select public.me_ok()));
drop policy if exists "drafts: own delete" on public.drafts;
create policy "drafts: own delete" on public.drafts for delete to authenticated using (user_id = auth.uid());
revoke all on public.drafts from anon;

create or replace function public.drafts_limit() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  -- чужая строка: молча дальше, откажет RLS — по ответу не узнать ничего о чужих черновиках (круг 28, BC1)
  if auth.uid() is not null and new.user_id is distinct from auth.uid() then return new; end if;
  perform public.quota_lock(new.user_id, 'drafts');   -- одновременные черновики — по очереди (проверка 28.12, круг 2)
  if exists(select 1 from public.drafts where user_id = new.user_id and key = new.key) then return new; end if;   -- это обновление
  -- у сайта ~970 ключей (задачи и уроки), каждый тронутый — строка; 500 молча останавливали перенос (BX3). 15 МБ ниже — как было
  if (select count(*) from public.drafts where user_id = new.user_id) >= 3000 then raise exception 'too_many_drafts'; end if;
  return new;
end $$;
drop trigger if exists drafts_limit on public.drafts;
create trigger drafts_limit before insert on public.drafts for each row execute function public.drafts_limit();
-- время черновика — по часам сервера, а не устройства: «чей новее» решают одни часы (круг 45, CN6)
create or replace function public.drafts_srv_time() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' or new.data is distinct from old.data then new.updated_at := now(); else new.updated_at := old.updated_at; end if;
  return new;
end $$;
drop trigger if exists drafts_srv_time on public.drafts;
create trigger drafts_srv_time before insert or update on public.drafts for each row execute function public.drafts_srv_time();
-- Всего на человека не больше ~15 МБ черновиков (проверка безопасности 03.11: иначе один аккаунт мог забить всю бесплатную базу).
create or replace function public.drafts_total() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null and new.user_id is distinct from auth.uid() then return new; end if;   -- чужая: откажет RLS (BC1)
  perform public.quota_lock(new.user_id, 'drafts');
  if (select coalesce(sum(octet_length(d.data::text)), 0) from public.drafts d where d.user_id = new.user_id and d.key <> new.key)
     + octet_length(new.data::text) > 15000000 then raise exception 'too_many_drafts'; end if;
  return new;
end $$;
drop trigger if exists drafts_total on public.drafts;
create trigger drafts_total before insert or update of data on public.drafts for each row execute function public.drafts_total();
revoke execute on function public.drafts_total() from public, anon, authenticated;

-- ---------- защита (проверка безопасности 02.11) ----------
-- 1) Подписка на пуш — только адрес настоящей службы браузера (иначе функция могла бы стучаться куда угодно), не больше 10 устройств.
alter table public.push_subs drop constraint if exists push_subs_endpoint_ok;
alter table public.push_subs add constraint push_subs_endpoint_ok check (
  endpoint ~* '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)/'
  and char_length(endpoint) <= 1000 and char_length(p256dh) <= 200 and char_length(auth) <= 100) not valid;
-- язык только из списка (иначе пуши ломались у всех после такой подписки), ua не длиннее 300 (проверка 28.12)
alter table public.push_subs drop constraint if exists push_subs_lang_ok;
alter table public.push_subs add constraint push_subs_lang_ok check (lang in ('he', 'ru', 'en') and (ua is null or char_length(ua) <= 300)) not valid;
-- старые подписки до этих проверок (круг 8): чужой адрес вместо службы пушей или ключи длиннее нормы — не настоящая подписка,
-- удаляем (функция слала бы туда пуши); язык не из списка и длинный ua — правим на месте, подписка остаётся
delete from public.push_subs where not (
  endpoint ~* '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)/'
  and char_length(endpoint) <= 1000 and char_length(p256dh) <= 200 and char_length(auth) <= 100);
update public.push_subs set lang = case when lang is null or lang in ('he', 'ru', 'en') then lang else 'he' end, ua = left(ua, 300)
  where lang not in ('he', 'ru', 'en') or char_length(ua) > 300;
create or replace function public.push_subs_limit() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.quota_lock(new.user_id, 'push_subs');   -- одновременные устройства — по очереди: не больше 10 (круг 26, K3)
  if (select count(*) from public.push_subs where user_id = new.user_id and endpoint <> new.endpoint) >= 10 then
    delete from public.push_subs where endpoint = (select endpoint from public.push_subs where user_id = new.user_id order by created_at limit 1);
  end if;
  return new;
end $$;
drop trigger if exists push_subs_limit on public.push_subs;
create trigger push_subs_limit before insert on public.push_subs for each row execute function public.push_subs_limit();

-- С какого адреса сайта подписано устройство. Пуш открывает тот адрес, где подписались,
-- поэтому подписки со старого адреса (denisv1.github.io/aac-study, до переезда 02.11 ~18:48 UTC) удаляем.
alter table public.push_subs add column if not exists origin text;
delete from public.push_subs where origin is null and created_at < '2026-11-02 18:48:00+00';
-- ключ шифрования устройства — у одной подписки: копия чужого адреса в другом написании несёт тот же ключ (круг 44, BK3/BK4).
-- Ключ сравниваем в одном виде (base64url без «=»). Копии одного ключа (до этой проверки) — оставляем новейшую, о прочих пишем
alter table public.push_subs add column if not exists key_norm text generated always as (translate(rtrim(p256dh, '='), '+/', '-_')) stored;
-- ключ — как байты, а не как текст (круг 45, CM4): p256dh — точка P-256 без сжатия (65 байт, первый 0x04), auth — 16 байт;
-- храним в одном виде (base64url без «=», лишние биты — нули). Вернёт null, если это не такие байты
create or replace function public.push_key_canon(p text, n int) returns text
language plpgsql immutable set search_path = public, pg_temp as $$
declare t text; b bytea;
begin
  if p is null or p !~ '^[A-Za-z0-9+/_-]+={0,2}$' then return null; end if;
  t := translate(rtrim(p, '='), '-_', '+/');
  b := decode(t || repeat('=', (4 - length(t) % 4) % 4), 'base64');
  if length(b) <> n or (n = 65 and get_byte(b, 0) <> 4) then return null; end if;
  return rtrim(translate(replace(encode(b, 'base64'), E'\n', ''), '+/', '-_'), '=');
exception when others then return null;
end $$;
do $k$ declare n int; m int; begin
  -- не ключ — подписка не работает (пуш на неё не зашифровать): удаляем
  delete from public.push_subs where public.push_key_canon(p256dh, 65) is null or public.push_key_canon(auth, 16) is null;
  get diagnostics m = row_count;
  if m > 0 then raise notice 'push_subs: % subscriptions with a broken device key removed', m; end if;
  -- копии одного ключа: у разных людей — остаётся самая старая (настоящий хозяин), у одного — его новейшая (CN3)
  delete from public.push_subs s using (
      select endpoint, user_id,
             first_value(user_id) over (partition by public.push_key_canon(p256dh, 65) order by created_at, endpoint) owner,
             row_number() over (partition by public.push_key_canon(p256dh, 65), user_id order by created_at desc, endpoint) rn
        from public.push_subs) x
    where s.endpoint = x.endpoint and (x.user_id <> x.owner or x.rn > 1);
  get diagnostics n = row_count;
  if n > 0 then raise notice 'push_subs: % copies of one device key removed (first owner kept)', n; end if;
  update public.push_subs set p256dh = public.push_key_canon(p256dh, 65), auth = public.push_key_canon(auth, 16)
    where p256dh <> public.push_key_canon(p256dh, 65) or auth <> public.push_key_canon(auth, 16);
end $k$;
create unique index if not exists push_subs_key_uniq on public.push_subs (key_norm);
alter table public.push_subs drop constraint if exists push_subs_key_ok;
alter table public.push_subs add constraint push_subs_key_ok check (p256dh ~ '^B[A-P][A-Za-z0-9_-]{84}[AEIMQUYcgkosw048]$' and auth ~ '^[A-Za-z0-9_-]{21}[AQgw]$');

-- 2) Сообщения о проблемах: не больше ~4 МБ (4 фото), 10 в час и 300 всего от одного человека.
alter table public.issues drop constraint if exists issues_info_size;
alter table public.issues add constraint issues_info_size check (octet_length(info::text) <= 4500000) not valid;
-- старые сообщения больше лимита (до проверки 02.11): админ не мог отметить их решёнными. Строка остаётся,
-- а вместо info — короткая метка: тип, начало текста и первые имена полей (круг 8)
update public.issues set info = jsonb_strip_nulls(jsonb_build_object('trimmed', true,
    'type', case when jsonb_typeof(info -> 'type') = 'string' then left(info ->> 'type', 20) end,
    'text', case when jsonb_typeof(info -> 'text') = 'string' then left(info ->> 'text', 2000) end,
    'keys', case when jsonb_typeof(info) = 'object' then (select coalesce(jsonb_agg(k), '[]') from (select k from jsonb_object_keys(info) k order by k limit 10) x) end))
  where octet_length(info::text) > 4500000;
create or replace function public.issues_limit() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare manual boolean := public.issue_manual(new.info);   -- один список ручных видов (issue_manual)
begin
  -- время, «решено» и src ставит база, не браузер; «гость» — только через report_issue_guest (проверка 28.12)
  new.created_at := now();
  if not (public.is_admin() or public.is_service()) then new.resolved := false; end if;
  -- чужой user_id: молча дальше, откажет RLS — ни счёта, ни очереди чужих отчётов (круг 28, BC1)
  if auth.uid() is not null and new.user_id is distinct from auth.uid() then return new; end if;
  if new.user_id is not null then
    new.src := null;
    if coalesce(new.info->>'type', '') = 'guest' then raise exception 'bad_report'; end if;
  end if;
  -- одновременные сообщения одного человека — по очереди, иначе все видят «ещё 9» (проверка 28.12, круг 2)
  if new.user_id is not null then perform public.quota_lock(new.user_id, 'issues'); end if;
  -- ручные сообщения и автоматические (ошибки, непонятый ответ) считаем отдельно, чтобы авто не съели лимит человека (10.12)
  if (select count(*) from public.issues where user_id = new.user_id and created_at > now() - interval '1 hour'
        and public.issue_manual(info) = manual) >= 10 then raise exception 'too_many_reports'; end if;
  if (select count(*) from public.issues where user_id = new.user_id and public.issue_manual(info) = manual) >= 300 then raise exception 'too_many_reports'; end if;
  -- всего от одного человека не больше ~30 МБ (03.11)
  if new.user_id is not null and (select coalesce(sum(octet_length(i.info::text)), 0) from public.issues i where i.user_id = new.user_id)
     + octet_length(new.info::text) > 30000000 then raise exception 'too_many_reports'; end if;
  return new;
end $$;
drop trigger if exists issues_limit on public.issues;
create trigger issues_limit before insert on public.issues for each row execute function public.issues_limit();

-- Сообщение о проблеме от гостя (экран входа/регистрации, ещё без аккаунта). Просьба Дениса 03.11.
-- Защита от спама: до ~1,5 МБ (2 фото); с одного адреса (IP) 5 в час; 30 в час на весь сайт;
-- непрочитанных гостевых не больше 60 и не больше ~40 МБ (проверка безопасности 03.11).
-- IP не хранится: только его хеш с секретной солью, чтобы считать лимит.
alter table public.issues add column if not exists src text;
create or replace function public.report_issue_guest(p jsonb) returns bigint
language plpgsql security definer set search_path = public, pg_temp as $$
declare new_id bigint; hdr jsonb; ip text; tag text;
begin
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'bad_report'; end if;
  if octet_length(p::text) > 1600000 then raise exception 'report_too_big'; end if;
  if auth.uid() is not null then raise exception 'bad_report'; end if;   -- вошедшие пишут через issues (там свои лимиты и бан)
  perform public.quota_lock('00000000-0000-0000-0000-000000000000', 'guest_issues');   -- гости — по очереди
  begin hdr := nullif(current_setting('request.headers', true), '')::jsonb; exception when others then hdr := null; end;
  -- первый адрес в X-Forwarded-For пишет сам браузер; последний добавил ближайший к нам прокси (проверка 28.12)
  -- shortcut: общий лимит 30 в час на всех гостей один человек может выбрать сам (принято 28.12)
  ip := coalesce(nullif(btrim(hdr->>'cf-connecting-ip'), ''), btrim(substring(coalesce(hdr->>'x-forwarded-for', '') from '[^,]*$')), '');
  tag := case when btrim(ip) = '' then null
    else md5(btrim(ip) || coalesce((select value from public.app_secrets where key = 'ip_salt'), 'aac')) end;
  if tag is not null and (select count(*) from public.issues i where i.src = tag and i.created_at > now() - interval '1 hour') >= 5
    then raise exception 'too_many_reports'; end if;
  if (select count(*) from public.issues i where i.user_id is null and i.info->>'type' = 'guest' and i.created_at > now() - interval '1 hour') >= 30
    then raise exception 'too_many_reports'; end if;
  if (select count(*) from public.issues i where i.user_id is null and i.info->>'type' = 'guest' and not i.resolved) >= 60
    then raise exception 'too_many_reports'; end if;
  if (select coalesce(sum(octet_length(i.info::text)), 0) from public.issues i where i.user_id is null and not i.resolved) > 40000000
    then raise exception 'too_many_reports'; end if;
  -- только известные поля и только текст (иначе странные данные могли сломать список у админа); картинки — только data:image/…
  insert into public.issues(user_id, info, src)
  values (null, jsonb_strip_nulls(jsonb_build_object(
      'type', 'guest',
      'text', left(case when jsonb_typeof(p->'text') = 'string' then p->>'text' end, 20000),
      'html', left(case when jsonb_typeof(p->'html') = 'string' then p->>'html' end, 1500000),
      'email', left(case when jsonb_typeof(p->'email') = 'string' then p->>'email' end, 200),
      'where', left(case when jsonb_typeof(p->'where') = 'string' then p->>'where' end, 40),
      'err', left(case when jsonb_typeof(p->'err') = 'string' then p->>'err' end, 400),
      'errText', left(case when jsonb_typeof(p->'errText') = 'string' then p->>'errText' end, 400),
      'errAt', left(case when jsonb_typeof(p->'errAt') in ('string', 'number') then p->>'errAt' end, 40),
      'page', left(case when jsonb_typeof(p->'page') = 'string' then p->>'page' end, 80),
      'ua', left(case when jsonb_typeof(p->'ua') = 'string' then p->>'ua' end, 400),
      'lang', left(case when jsonb_typeof(p->'lang') = 'string' then p->>'lang' end, 10),
      'screen', left(case when jsonb_typeof(p->'screen') = 'string' then p->>'screen' end, 40),
      'images', case when jsonb_typeof(p->'images') = 'array' then
        (select coalesce(jsonb_agg(x), '[]'::jsonb) from (select x from jsonb_array_elements(p->'images') x
          where jsonb_typeof(x) = 'string' and x #>> '{}' like 'data:image/%' limit 2) z) end)), tag)
  returning id into new_id;
  return new_id;
end $$;
revoke execute on function public.report_issue_guest(jsonb) from public;
grant execute on function public.report_issue_guest(jsonb) to anon, authenticated;

-- 3) Очки только за то, что есть на сайте: список ключей (уроки, задачи) заполняет страница setup.html.
--    Пустой список = очков нет (раньше пустой список пропускал всё, проверка 28.12). lvl — уровень задачи (0 = обычная).
create table if not exists public.award_keys (key text primary key);
alter table public.award_keys add column if not exists lvl int not null default 0;
alter table public.award_keys enable row level security;   -- без политик: снаружи не видно
revoke all on public.award_keys from anon, authenticated;
create or replace function public.award_key_ok(p_key text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  -- каждый вид ключа — строго своей формы: лишние части («:he:1», «:he:2»…) давали бесконечные очки (проверка 28.12, круг 2)
  select case
    when p_key ~ '^(read:[A-Za-z0-9._-]{1,80}|solve:[A-Za-z0-9._-]{1,80}:[A-Za-z0-9._-]{1,80})$'
      then exists(select 1 from public.award_keys where key = p_key)
    when p_key ~ '^download:[A-Za-z0-9._-]{1,80}:(he|ru|offline)$'
      then exists(select 1 from public.award_keys where key = 'read:' || split_part(p_key, ':', 2))
    else false end;
$$;
revoke execute on function public.award_key_ok(text) from public, anon, authenticated;

-- ============ Пароль: менять можно не чаще раза в 24 часа (просьба 02.11) ============
-- Работает и для «Забыл пароль?», и для смены пароля. Время последней смены видит только сам человек.
create table if not exists public.pass_changes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  changed_at timestamptz not null default now()
);
alter table public.pass_changes enable row level security;
drop policy if exists "pass_changes: read own" on public.pass_changes;
create policy "pass_changes: read own" on public.pass_changes for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.pass_changes from anon, authenticated;
grant select on public.pass_changes to authenticated;

-- В 24 часа идёт только настоящая смена пароля самим человеком (вошёл и сменил, или «новый пароль» по своей ссылке из
-- письма): не первый пароль после подтверждения, не сброс админом, не стирание при подтверждении и не то, что может
-- вызвать чужой без входа (повторная регистрация на неподтверждённую почту) — круг 44, K10. Пишем строку в конце
-- транзакции (pass_cooldown_end), когда журнал Auth уже сказал, кто менял.
create or replace function public.pass_cooldown() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare last timestamptz;
begin
  if new.encrypted_password is distinct from old.encrypted_password and coalesce(old.encrypted_password, '') <> ''
     and coalesce(new.encrypted_password, '') <> '' and old.email_confirmed_at is not null then
    perform set_config('aac.pass_rec', new.id::text, true);
    select changed_at into last from public.pass_changes where user_id = new.id;
    -- сброс по ссылке из письма («Забыл пароль?») не ждёт 24 часа: иначе после взлома хозяин сутки не мог вернуть
    -- аккаунт (круг 3). Признак: письмо было (recovery_sent_at) в последний час, ссылку уже открыли (токен стёрт)
    -- и после письма появился вход по ссылке (в auth.mfa_amr_claims это 'otp', в старых версиях 'recovery').
    if last is not null and last > now() - interval '24 hours' then
      begin
        -- old.: при смене пароля Supabase в том же UPDATE стирает recovery_sent_at
        if old.recovery_sent_at > now() - interval '1 hour' and coalesce(old.recovery_token, '') = ''
           and exists(select 1 from auth.mfa_amr_claims c join auth.sessions s on s.id = c.session_id
                      where s.user_id = new.id and c.authentication_method in ('otp', 'recovery') and c.created_at >= old.recovery_sent_at) then
          last := null;
        end if;
      exception when others then null;   -- нет таблицы/прав — обычное правило
      end;
      if last is not null then perform set_config('aac.pass_cooldown', new.id::text, true); end if;
    end if;
  end if;
  return new;
end $$;
revoke execute on function public.pass_cooldown() from public, anon, authenticated;
drop trigger if exists pass_cooldown on auth.users;
create trigger pass_cooldown before update of encrypted_password on auth.users
  for each row execute function public.pass_cooldown();
-- Supabase Auth меняет пароль одним и тем же UPDATE и для человека, и для админа. Различаются они только журналом
-- в той же транзакции: человек — 'user_updated_password', админ — одно 'user_modified'. Админ не ждёт и не считается.
-- Журнал в базе можно выключить (Authentication → Audit Logs, DD1): тогда признак другой — это Supabase Auth (не SQL Editor),
-- и человек остаётся в своём входе (выходит только на других устройствах), а админа Auth выводит отовсюду
create or replace function public.pass_cooldown_end() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare acts text[];
begin
  if coalesce(current_setting('aac.pass_rec', true), '') <> new.id::text or coalesce(new.encrypted_password, '') = '' then return null; end if;
  begin
    select array_agg(payload->>'action') into acts from auth.audit_log_entries
      where xmin::text = (pg_current_xact_id()::xid)::text;
  exception when others then acts := null;
  end;
  if acts is not null then
    if not ('user_updated_password' = any(acts)) then return null; end if;
  else
    begin
      if session_user <> 'supabase_auth_admin' or not exists(select 1 from auth.sessions s where s.user_id = new.id) then return null; end if;
    exception when others then null;   -- нет прав — как раньше: правило 24 ч и запись
    end;
  end if;
  if coalesce(current_setting('aac.pass_cooldown', true), '') = new.id::text then raise exception 'pass_cooldown' using errcode = 'PT429'; end if;
  insert into public.pass_changes(user_id, changed_at) values (new.id, now())
    on conflict (user_id) do update set changed_at = excluded.changed_at;
  return null;
end $$;
revoke execute on function public.pass_cooldown_end() from public, anon, authenticated;
drop trigger if exists pass_cooldown_end on auth.users;
create constraint trigger pass_cooldown_end after update of encrypted_password on auth.users
  deferrable initially deferred for each row execute function public.pass_cooldown_end();

-- Проверка безопасности 03.11: настройки профиля не больше ~8 КБ.
alter table public.profiles drop constraint if exists profiles_prefs_size;
alter table public.profiles add constraint profiles_prefs_size check (octet_length(prefs::text) <= 8000) not valid;

-- =====================================================================
-- Домашние задания (03.11): «Я сделал» + ежедневное напоминание.
-- Список заданий (hw_items) setup.html заполняет из data/homework.js, расписание (pg_cron) — тоже там.
-- =====================================================================
create table if not exists public.hw_items (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  due timestamptz,
  title jsonb not null default '{}'::jsonb
);
alter table public.hw_items enable row level security;
drop policy if exists "hw_items: read" on public.hw_items;
create policy "hw_items: read" on public.hw_items for select to authenticated using (true);
revoke all on public.hw_items from anon;
revoke insert, update, delete on public.hw_items from authenticated;
grant select on public.hw_items to authenticated;

create table if not exists public.hw_done (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  hw_id text not null check (hw_id ~ '^[a-z0-9-]{1,80}$'),
  done_at timestamptz not null default now(),
  primary key (user_id, hw_id)
);
alter table public.hw_done enable row level security;
drop policy if exists "hw_done: read own" on public.hw_done;
create policy "hw_done: read own" on public.hw_done for select to authenticated using (user_id = auth.uid());
drop policy if exists "hw_done: add own" on public.hw_done;
create policy "hw_done: add own" on public.hw_done for insert to authenticated
  with check (user_id = auth.uid() and (select public.me_ok()) and exists (select 1 from public.hw_items i where i.id = hw_id));
drop policy if exists "hw_done: remove own" on public.hw_done;
create policy "hw_done: remove own" on public.hw_done for delete to authenticated using (user_id = auth.uid());
revoke all on public.hw_done from anon;
revoke update on public.hw_done from authenticated;
grant select, insert, delete on public.hw_done to authenticated;

-- ключ, с которым расписание зовёт функцию push (снаружи его никто не видит)
insert into public.app_secrets(key, value) values ('cron_key', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
  on conflict (key) do nothing;
