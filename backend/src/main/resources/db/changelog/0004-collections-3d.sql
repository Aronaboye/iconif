--liquibase formatted sql

--changeset atmstudio:0004-collections-3d
-- Collections 3D disponibles par icône (argile, bloc, satin, verre), séparées par des virgules.
-- Placé avant 0002 dans le changelog maître : 0002 (rejoué à chaque changement) écrit cette colonne.
alter table icone add column collections_3d varchar(100) not null default '';
--rollback alter table icone drop column collections_3d;
