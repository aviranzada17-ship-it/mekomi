export interface CommunityUpdate {
  id: string;
  icon: string;
  title: string;
  body: string;
  source: string;
  date: string;
}

// Production starts with no council/committee announcements — add real ones here as they come in.
export const communityUpdates: CommunityUpdate[] = [];
