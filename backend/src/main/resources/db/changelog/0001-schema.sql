--liquibase formatted sql

--changeset atmstudio:0001-famille
create table famille (
    id     varchar(40) primary key,
    nom    varchar(80) not null,
    ordre  int not null
);
--rollback drop table famille;

--changeset atmstudio:0001-icone
create table icone (
    slug       varchar(60) primary key,
    famille_id varchar(40) not null references famille(id),
    nom        varchar(120) not null,
    consigne   varchar(240) not null,
    priorite   smallint not null check (priorite between 1 and 3),
    a_3d       boolean not null default false,
    ordre      int not null
);
create index icone_famille_idx on icone(famille_id);
--rollback drop table icone;

--changeset atmstudio:0001-abonnement
-- Offre d'un compte, attribuée par l'équipe (paiement Wave / Orange Money, ADR-005).
-- Clé = e-mail : l'offre peut être posée avant même que la personne crée son compte.
create table abonnement (
    email           varchar(255) primary key,
    offre           varchar(10) not null check (offre in ('PRO', 'STUDIO')),
    valable_jusqu_au date not null,
    note            varchar(500),
    cree_le         timestamptz not null default now(),
    modifie_le      timestamptz not null default now()
);
--rollback drop table abonnement;

--changeset atmstudio:0001-demande
create table demande_studio (
    id         bigserial primary key,
    nom        varchar(120) not null,
    organisation varchar(160) not null,
    email      varchar(255) not null,
    telephone  varchar(40),
    besoin     varchar(2000) not null,
    statut     varchar(12) not null default 'NOUVELLE' check (statut in ('NOUVELLE', 'EN_COURS', 'CLOSE')),
    cree_le    timestamptz not null default now()
);
--rollback drop table demande_studio;
