export interface Raffle {
  id: string;
  title: string;
  prize: string;
  sponsorName: string;
  sponsorBusinessId?: string;
  minPoints: number;
  deadline: string;
  emoji: string;
}

// Production starts with no sponsored raffles — add one for real once a business sponsors it.
export const raffles: Raffle[] = [];
