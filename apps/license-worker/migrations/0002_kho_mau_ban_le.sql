-- Giá bán lẻ bằng đồng, chỉ có khi quyền dùng là retail
alter table templates add column price integer;

-- Ngày bắt đầu đợt sử dụng liên tục hiện tại, dùng để tính năm của lượt tặng
alter table agencies add column term_from text not null default '';
update agencies set term_from = date(created_at, '+7 hours');

create table collections (
  id integer primary key autoincrement,
  name text not null unique,
  sort integer not null
);

create table template_collections (
  template_id text not null references templates (id),
  collection_id integer not null references collections (id),
  primary key (template_id, collection_id)
);

create table purchase_requests (
  id integer primary key autoincrement,
  agency_id text not null references agencies (id),
  template_id text not null references templates (id),
  -- Giá lúc gửi yêu cầu, không đổi theo danh mục
  price integer not null,
  state text not null default 'pending' check (state in ('pending', 'approved', 'rejected', 'cancelled')),
  reason text,
  created_at text not null,
  done_at text
);
create unique index one_pending_request on purchase_requests (agency_id, template_id) where state = 'pending';

create table entitlements (
  id integer primary key autoincrement,
  agency_id text not null references agencies (id),
  template_id text not null references templates (id),
  -- gift: đại lý dùng lượt tặng của gói. given: chủ nền tảng tặng thêm
  source text not null check (source in ('bought', 'gift', 'given')),
  request_id integer unique references purchase_requests (id),
  -- Theo giờ Việt Nam
  granted_on text not null,
  revoked_at text
);
create unique index one_active_entitlement on entitlements (agency_id, template_id) where revoked_at is null;

create table payment_account (
  id integer primary key check (id = 1),
  bank text not null,
  number text not null,
  holder text not null
);

insert into collections (name, sort) values ('New Release', 1), ('New Vogue', 2);
