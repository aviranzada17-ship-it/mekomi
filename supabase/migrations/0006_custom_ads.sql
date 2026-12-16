-- Custom carousel ads: an owner can either run a "quick" ad (just their own
-- business data, no extra input) or write/upload their own title + image/video
-- for the slide. Slots already expire via businesses.ad_featured_until.

alter table businesses
  add column ad_title text,
  add column ad_media_url text;
