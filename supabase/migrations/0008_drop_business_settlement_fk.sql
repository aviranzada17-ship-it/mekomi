-- A business can now be in a settlement outside our fixed list (see
-- settlement_name on businesses), so settlement_id is no longer guaranteed to
-- match a row in settlements.

alter table businesses
  drop constraint if exists businesses_settlement_id_fkey;
