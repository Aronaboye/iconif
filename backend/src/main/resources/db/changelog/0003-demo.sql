--liquibase formatted sql

--changeset atmstudio:0003-demo context:dev
-- Compte de démonstration en offre Pro (realm Keycloak : pro@atmstudio.local / pro).
insert into abonnement (email, offre, valable_jusqu_au, note)
values ('pro@atmstudio.local', 'PRO', date '2027-12-31', 'Compte de démonstration');
--rollback delete from abonnement where email = 'pro@atmstudio.local';
