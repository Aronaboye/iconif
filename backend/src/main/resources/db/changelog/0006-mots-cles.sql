--liquibase formatted sql

--changeset atmstudio:0006-mots-cles
-- Mots-clés de recherche par icône, séparés par « | » (ADR-030), écrits par 0002 (icons/src/mots-cles.mjs).
-- Placé avant 0002 dans le changelog maître, comme 0004.
alter table icone add column mots_cles varchar(1000) not null default '';
--rollback alter table icone drop column mots_cles;
