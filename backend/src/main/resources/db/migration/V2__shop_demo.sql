create schema shop;
create table shop.accounts (
 id bigint generated always as identity primary key,
 email varchar(160) unique not null, name varchar(80) not null, hash text not null,
 staff boolean not null default false, points int not null default 0 check(points>=0),
 address text not null default '', city text not null default '', phone text not null default '',
 created_at timestamptz default now()
);
create table shop.sessions (
 token text primary key, owner bigint not null references shop.accounts,
 expires timestamptz not null default now()+interval '12 hours'
);
create table shop.failures(email text not null, at_time timestamptz default now());
create index failures_email on shop.failures(email,at_time);
create table shop.products (
 id int primary key, name text not null, category text not null,
 price numeric(12,2) not null check(price>0), grams int not null check(grams>0),
 stock int not null check(stock>=0), reserved int not null default 0 check(reserved between 0 and stock)
);
insert into shop.products(id,name,category,price,grams,stock) values
(1,'Casque Nova Air','ELEC',849,260,18),
(2,'Montre Pulse Sport','ELEC',549,70,23),
(3,'Machine Espresso Alba','MAISON',1890,5200,9),
(4,'Sac à dos Atlas','AUTRE',329,720,12),
(5,'Écouteurs Air Mini','ELEC',279,48,29),
(6,'Lampe de table Noura','MAISON',349,950,16),
(7,'Baskets Sprint 01','AUTRE',599,780,8),
(8,'Miel de thym du Souss','ALIM',139,650,33),
(9,'Enceinte Wave Go','ELEC',399,550,24),
(10,'Bouilloire Sauge','MAISON',449,1100,12),
(11,'Gourde isotherme Rif','AUTRE',179,300,25),
(12,'Huile d’olive de Meknès','ALIM',119,1100,52),
(13,'Clavier mécanique K68','ELEC',699,800,10),
(14,'Bols en céramique de Fès','MAISON',240,1700,14),
(15,'Sac week-end en cuir','AUTRE',1290,1600,6),
(16,'Café en grains Médina','ALIM',95,250,30);

create table shop.orders (
 id uuid primary key, owner bigint not null references shop.accounts,
 state text not null check(state in ('PAYEE','PREPAREE','EXPEDIEE','LIVREE','ANNULEE','RETOURNEE')),
 total numeric(12,2) not null check(total>0), earned int not null, redeemed int not null,
 snapshot jsonb not null, created_at timestamptz not null default now(), delivered timestamptz
);
create index orders_owner on shop.orders(owner,created_at);
create table shop.lines (
 parent uuid references shop.orders, sku int references shop.products, qty int not null check(qty between 1 and 20),
 primary key(parent,sku)
);
create table shop.events (
 id bigint generated always as identity primary key, actor bigint references shop.accounts,
 parent uuid references shop.orders, event text not null, at_time timestamptz default now()
);
create table shop.cases (
 id bigint generated always as identity primary key, parent uuid not null references shop.orders,
 kind text not null, body text not null, state text default 'OUVERTE', reply text default '',
 created_at timestamptz default now()
);
create unique index pending_return on shop.cases(parent) where kind='RETOUR' and state='OUVERTE';
