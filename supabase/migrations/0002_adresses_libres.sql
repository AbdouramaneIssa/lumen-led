-- Supprime un compte de connexion qui n'est relié ni à un client ni à l'équipe
create function public.liberer_adresse(p_email text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users u where u.email = lower(p_email) and u.created_at < now() - interval '10 seconds'
    and not exists (select 1 from public.clients where id = u.id) and not exists (select 1 from public.equipe where id = u.id);
  return found;
end $$;
revoke all on function public.liberer_adresse from public, anon, authenticated;
grant execute on function public.liberer_adresse to service_role;
create policy "admin voit les photos" on storage.objects for select to authenticated using (bucket_id = 'produits' and (select private.est_admin()));
create policy "admin retire des photos" on storage.objects for delete to authenticated using (bucket_id = 'produits' and (select private.est_admin()));
