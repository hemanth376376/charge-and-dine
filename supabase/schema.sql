-- Charge & Dine demo schema.
-- The permissive anon policies below are for a public demo. Replace them with
-- authenticated, role-scoped policies before using real customer data.

create extension if not exists pgcrypto;

create table if not exists public.stations (
  id text primary key,
  name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  active boolean not null default true
);

create table if not exists public.parking_spots (
  id text primary key,
  station_id text not null references public.stations(id) on delete cascade,
  label text not null,
  occupied boolean not null default false,
  lat double precision not null,
  lng double precision not null,
  unique (station_id, label)
);

create table if not exists public.vehicles (
  id text primary key default gen_random_uuid()::text,
  registration text not null,
  color text not null,
  customer_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.vendors (
  id text primary key,
  name text not null,
  kind text not null check (kind in ('cafe', 'restaurant')),
  cuisine text not null default '',
  rating numeric(2,1) not null default 4.5,
  lat double precision not null,
  lng double precision not null,
  eta integer not null default 25,
  image text not null default '',
  address text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_categories (
  id text primary key,
  vendor_id text not null references public.vendors(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  unique (vendor_id, name)
);

create table if not exists public.menu_items (
  id text primary key,
  vendor_id text not null references public.vendors(id) on delete cascade,
  category text not null default 'Mains',
  name text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image text not null default '',
  prep_minutes integer not null default 15,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  order_code text not null unique,
  otp text not null,
  status text not null check (status in ('placed', 'notified', 'accepted', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'rejected', 'cancelled')),
  vendor_id text not null references public.vendors(id),
  vendor_name text not null,
  vendor_kind text not null check (vendor_kind in ('cafe', 'restaurant')),
  vehicle_plate text not null,
  vehicle_color text not null,
  parking_spot_label text not null,
  station_name text not null,
  subtotal numeric(10,2) not null,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  instructions text not null default '',
  cancel_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references public.orders(id) on delete cascade,
  menu_item_id text not null references public.menu_items(id),
  menu_item_name text not null,
  price numeric(10,2) not null,
  quantity integer not null check (quantity > 0),
  instructions text not null default '',
  unique (order_id, menu_item_id)
);

create table if not exists public.status_history (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references public.orders(id) on delete cascade,
  status text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (order_id, status)
);

create table if not exists public.notifications (
  id text primary key default gen_random_uuid()::text,
  vendor_id text not null references public.vendors(id) on delete cascade,
  order_id text not null references public.orders(id) on delete cascade,
  type text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists orders_vendor_created_idx on public.orders (vendor_id, created_at desc);
create index if not exists orders_status_created_idx on public.orders (status, created_at desc);
create index if not exists status_history_order_idx on public.status_history (order_id, created_at);
create index if not exists notifications_vendor_read_idx on public.notifications (vendor_id, read, created_at desc);

alter table public.stations enable row level security;
alter table public.parking_spots enable row level security;
alter table public.vehicles enable row level security;
alter table public.vendors enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.status_history enable row level security;
alter table public.notifications enable row level security;

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'stations', 'parking_spots', 'vehicles', 'vendors', 'menu_categories',
    'menu_items', 'orders', 'order_items', 'status_history', 'notifications'
  ] loop
    execute format('drop policy if exists "demo public access" on public.%I', table_name);
    execute format(
      'create policy "demo public access" on public.%I for all to anon, authenticated using (true) with check (true)',
      table_name
    );
  end loop;
end $$;

alter table public.orders replica identity full;
alter table public.order_items replica identity full;
alter table public.status_history replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.order_items;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.status_history;
exception when duplicate_object then null;
end $$;
