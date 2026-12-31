// The one place that defines what publishing a business page costs. The terms,
// the publishing form, the FAQ and the owner's area all read from here.
// No payment is collected by the app yet: before the first paid stage starts,
// owners have to be told and asked for a payment method.

const FREE_MONTHS = 4;
const LAUNCH = new Date(2027, 0, 1);

const monthsAfterLaunch = (months: number) => new Date(LAUNCH.getFullYear(), LAUNCH.getMonth() + months, 1);

export interface PriceStage {
  price: number; // ₪ per month, for one business page
  from: Date;
  until?: Date; // exclusive
}

export const PRICE_STAGES: PriceStage[] = [
  { price: 0, from: LAUNCH, until: monthsAfterLaunch(FREE_MONTHS) },
  { price: 10, from: monthsAfterLaunch(FREE_MONTHS), until: monthsAfterLaunch(12) },
  { price: 29, from: monthsAfterLaunch(12) },
];

export const currentStage = (now = new Date()): PriceStage =>
  [...PRICE_STAGES].reverse().find((s) => now >= s.from) ?? PRICE_STAGES[0];

export const isFreeNow = () => currentStage().price === 0;

export const formatDay = (d: Date) => `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;

const lastDay = (s: PriceStage) => {
  const d = new Date(s.until!);
  d.setDate(d.getDate() - 1);
  return d;
};

export const stagePrice = (s: PriceStage) => (s.price === 0 ? "חינם" : `${s.price} ₪ לחודש`);

export const stagePeriod = (s: PriceStage) =>
  s.until ? `עד ${formatDay(lastDay(s))}` : `מ-${formatDay(s.from)}`;

// "חינם עד 30.4.2027, 10 ₪ לחודש עד 31.12.2027 ו-29 ₪ לחודש מ-1.1.2028"
export const PRICING_SENTENCE = PRICE_STAGES.map((s) => `${stagePrice(s)} ${stagePeriod(s)}`)
  .join(", ")
  .replace(/, (?=[^,]*$)/, " ו-");
