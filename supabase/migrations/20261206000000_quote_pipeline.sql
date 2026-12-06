-- =============================================================================
-- Suivi commercial des devis + envoi des nouveaux articles aux abonnés.
-- (Le statut de lecture « status » de la boîte de réception reste inchangé.)
-- =============================================================================
alter table public.quote_requests
  add column stage text not null default 'to_quote'
    check (stage in ('to_quote', 'sent', 'negotiation', 'won', 'lost')),
  add column amount bigint check (amount is null or amount >= 0),   -- montant proposé, en FCFA
  add column follow_up_on date,                                     -- date de relance prévue
  add column notes text,                                            -- notes privées
  add column stage_updated_at timestamptz;

create index quote_requests_follow_up_idx on public.quote_requests (follow_up_on)
  where stage in ('to_quote', 'sent', 'negotiation');

-- =============================================================================
-- Articles : date d'envoi aux abonnés (évite d'envoyer deux fois le même article)
-- =============================================================================
alter table public.posts add column newsletter_sent_at timestamptz;
