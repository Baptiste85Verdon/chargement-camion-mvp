-- Quart de tour à plat d'un article placé (RG-04 ; cahier fonctionnel 5.5,
-- cahier technique 3 et 5.18).
--
-- Jusqu'ici, la longueur d'un article placé suivait toujours la longueur de la
-- caisse (« à plat », « debout » ou « contre une paroi »). Un quart de tour
-- autour de la verticale pose l'article en travers : une palette en travers,
-- ou une fenêtre debout face au fond au lieu de face à une paroi. La colonne
-- pivote le retient ; faux par défaut, ce qui garde les plans existants tels
-- quels. Le calcul ne pivote pas ; seul l'ajustement à la main le fait.

alter table public.placement
  add column pivote boolean not null default false;

comment on column public.placement.pivote is
  'Vrai quand l''article est tourné d''un quart de tour à plat : sa longueur est en travers de la caisse (RG-04).';

-- Droits : anon ajoute et modifie déjà des placements sur toute la table
-- (grant select, insert, update, migration du 15 novembre), colonne comprise.
-- Les politiques RLS de placement s'appliquent sans changement.
-- V1 sans compte (RG-17) : ouvert au rôle anon, à durcir avec les comptes.

-- ---------------------------------------------------------------------------
-- ajuster_plan : garde aussi le quart de tour
-- ---------------------------------------------------------------------------
-- Même fonction que dans la migration du 29 novembre ; un placement porte en
-- plus « pivote » (absent : faux), à l'ajout comme à la modification.
drop function public.ajuster_plan(uuid, jsonb, jsonb);

create function public.ajuster_plan(
  p_plan_id uuid,
  p_placements jsonb,
  p_unites_retirees jsonb
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_plan public.plan_chargement;
  v_gardes uuid[];
  v_placement jsonb;
begin
  -- Verrou sur la version : deux ajustements simultanés passent l'un après
  -- l'autre, sans se mélanger.
  select * into v_plan from public.plan_chargement where id = p_plan_id for update;
  if not found then
    raise exception 'plan_introuvable' using errcode = 'P0002';
  end if;
  if exists (
    select 1 from public.plan_chargement
    where tournee_id = v_plan.tournee_id and version > v_plan.version
  ) then
    raise exception 'plan_pas_dernier' using errcode = '23514';
  end if;

  if jsonb_typeof(p_unites_retirees) <> 'array' then
    raise exception 'unites_retirees_invalides' using errcode = '23514';
  end if;

  -- Une unité retirée n'a pas de placement.
  if exists (
    select 1
    from jsonb_array_elements(p_unites_retirees) as r
    join jsonb_array_elements(p_placements) as p
      on p ->> 'ligne_commande_id' = r ->> 'ligne_commande_id'
     and (p ->> 'numero_unite')::integer = (r ->> 'numero_unite')::integer
  ) then
    raise exception 'unite_placee_et_retiree' using errcode = '23514';
  end if;

  -- Les placements gardés doivent tous appartenir à cette version.
  select coalesce(array_agg((p ->> 'id')::uuid), '{}')
    into v_gardes
    from jsonb_array_elements(p_placements) as p
    where p ->> 'id' is not null;
  if exists (
    select 1 from unnest(v_gardes) as g(id)
    where not exists (
      select 1 from public.placement pl where pl.id = g.id and pl.plan_id = p_plan_id
    )
  ) then
    raise exception 'placement_introuvable' using errcode = 'P0002';
  end if;

  -- Les unités remises doivent être des lignes d'une commande de la tournée.
  if exists (
    select 1 from jsonb_array_elements(p_placements) as p
    where p ->> 'id' is null
      and not exists (
        select 1
        from public.ligne_commande l
        join public.commande c on c.id = l.commande_id
        where l.id = (p ->> 'ligne_commande_id')::uuid
          and c.tournee_id = v_plan.tournee_id
      )
  ) then
    raise exception 'ligne_introuvable' using errcode = 'P0002';
  end if;

  -- Unités retirées (leurs signalements suivent par cascade).
  delete from public.placement
    where plan_id = p_plan_id and not (id = any (v_gardes));

  for v_placement in select value from jsonb_array_elements(p_placements) loop
    if v_placement ->> 'id' is null then
      insert into public.placement (
        plan_id, ligne_commande_id, numero_unite, x, y, z, orientation, pivote, rang, statut
      ) values (
        p_plan_id,
        (v_placement ->> 'ligne_commande_id')::uuid,
        (v_placement ->> 'numero_unite')::integer,
        (v_placement ->> 'x')::integer,
        (v_placement ->> 'y')::integer,
        (v_placement ->> 'z')::integer,
        v_placement ->> 'orientation',
        coalesce((v_placement ->> 'pivote')::boolean, false),
        (v_placement ->> 'rang')::integer,
        coalesce(v_placement ->> 'statut', 'a_faire')
      );
    else
      update public.placement set
        x = (v_placement ->> 'x')::integer,
        y = (v_placement ->> 'y')::integer,
        z = (v_placement ->> 'z')::integer,
        orientation = v_placement ->> 'orientation',
        pivote = coalesce((v_placement ->> 'pivote')::boolean, false),
        rang = (v_placement ->> 'rang')::integer
      where id = (v_placement ->> 'id')::uuid;
    end if;
  end loop;

  -- Le rang est vérifié maintenant plutôt qu'à la validation de la
  -- transaction : l'erreur remonte ainsi de la fonction, avec son code.
  set constraints public.placement_rang_unique immediate;

  update public.plan_chargement
    set ajuste_a_la_main = true, unites_retirees = p_unites_retirees
    where id = p_plan_id;

  return jsonb_build_object(
    'plan', (select to_jsonb(pc) from public.plan_chargement pc where pc.id = p_plan_id),
    'placements', (
      select coalesce(jsonb_agg(to_jsonb(pl) order by pl.rang), '[]'::jsonb)
      from public.placement pl where pl.plan_id = p_plan_id
    )
  );
end;
$$;

-- Droits d'exécution, comme pour la fonction qu'elle remplace : EXECUTE
-- retiré à PUBLIC, accordé au seul rôle anon (V1 sans compte, RG-17 ; à
-- passer au rôle authenticated quand les comptes arriveront).
revoke execute on function public.ajuster_plan(uuid, jsonb, jsonb) from public;
grant execute on function public.ajuster_plan(uuid, jsonb, jsonb) to anon;
