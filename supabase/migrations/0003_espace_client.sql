-- Adresse de livraison habituelle, modifiable par le client dans son espace
alter table public.clients add column ville text not null default '', add column adresse text not null default '';
