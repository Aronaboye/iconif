--liquibase formatted sql

--changeset atmstudio:0005-favoris
-- Icônes mises de côté par un compte (ADR-029) ; le navigateur garde aussi sa copie pour les visiteurs sans compte.
create table favori (
    email     varchar(255) not null,
    slug      varchar(60)  not null references icone (slug) on delete cascade,
    ajoute_le timestamptz  not null default now(),
    primary key (email, slug)
);
--rollback drop table favori;
