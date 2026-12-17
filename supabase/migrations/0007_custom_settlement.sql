-- Lets a business pick a settlement that isn't in our fixed list: settlement_id
-- becomes a generated "custom-..." id and settlement_name holds the typed name.

alter table businesses
  add column settlement_name text;
