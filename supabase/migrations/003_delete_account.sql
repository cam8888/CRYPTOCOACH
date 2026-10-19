-- CryptoCoach: "Supprimer mon compte" (required by the App Store for any app with accounts).
-- Deletes all the signed-in user's data, then their login itself.
-- security definer = runs with the owner's rights, which are needed to delete from auth.users.
-- It can only ever delete the account of the person calling it (auth.uid()).

create or replace function delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
declare
  v_email text := auth.jwt() ->> 'email';
  v_id uuid := auth.uid();
begin
  if v_id is null then
    raise exception 'Tu dois être connecté·e pour supprimer ton compte';
  end if;
  delete from public.transactions where email = v_email;
  delete from public.holdings where email = v_email;
  delete from public.lesson_progress where email = v_email;
  delete from public.users where email = v_email;
  delete from auth.users where id = v_id;
end;
$$;

revoke execute on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;
