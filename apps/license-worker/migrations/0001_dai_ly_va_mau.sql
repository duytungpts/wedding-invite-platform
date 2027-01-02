create table agencies (
  id text primary key,
  license_key text not null unique,
  name text not null,
  domain text not null unique,
  email text not null,
  plan text not null check (plan in ('basic', 'pro', 'ultra')),
  -- Gói sẽ áp dụng khi gia hạn
  next_plan text check (next_plan in ('basic', 'pro', 'ultra')),
  -- Ngày cuối còn dùng được, theo giờ Việt Nam
  expires_on text not null,
  blocked integer not null default 0,
  -- 1 khi site đã mở được bằng tên miền và đăng nhập được
  ready integer not null default 0,
  used_bytes integer not null default 0,
  last_seen_at text,
  created_at text not null
);

create table templates (
  id text primary key,
  name text not null,
  required text not null check (required in ('basic', 'pro', 'ultra', 'retail')),
  state text not null check (state in ('draft', 'on_sale', 'stopped')),
  sort integer not null
);

-- Mẫu chưa có trong phần mềm thì để nháp. Mở bán ở site chính khi thiết kế xong.
insert into templates (id, name, required, state, sort) values
  ('khoi-mau', 'Khối màu', 'basic', 'on_sale', 1),
  ('thu-son', 'Thư son', 'basic', 'draft', 2),
  ('xep-lop', 'Xếp lớp', 'basic', 'draft', 3),
  ('mot-net', 'Một nét', 'pro', 'draft', 4),
  ('song-hanh', 'Song hành', 'pro', 'draft', 5),
  ('cham', 'Chạm', 'ultra', 'draft', 6);
