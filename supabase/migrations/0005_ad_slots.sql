-- Paid home-page carousel placement ("קרוסלת פרסום"). A business with an active
-- offer can claim a slot (free during the launch promo, first-come-first-served,
-- capped in the app layer); the slide links straight to their business page.

alter table businesses
  add column ad_featured_until timestamptz;
