create table if not exists drivers (
  id uuid primary key default gen_random_uuid(),
  telefon text not null,
  arac_tipi text not null default '',
  istikamet text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists drivers_telefon_uidx on drivers (telefon);
create index if not exists drivers_active_idx on drivers (active, updated_at desc);
