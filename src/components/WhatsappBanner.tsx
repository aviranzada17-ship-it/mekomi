import { Button } from "./ui/Button";

// Paste the real invite link (https://chat.whatsapp.com/...) here to show the banner.
const COMMUNITY_GROUP_LINK: string = "";

export function WhatsappBanner() {
  if (!COMMUNITY_GROUP_LINK) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col items-center gap-4 rounded-[22px] bg-success/10 p-6 text-center md:flex-row md:text-right">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success text-2xl text-white">
          💬
        </div>
        <div className="flex-1">
          <h3 className="font-display text-lg font-bold text-ink">
            הצטרפו לקבוצת הוואטסאפ הקהילתית
          </h3>
          <p className="mt-1 text-sm text-muted">
            עדכונים על עסקים חדשים, מבצעים מיוחדים והודעות מהקהילה - כל הבקעה, עמק בית שאן והמעיינות ועמק הירדן במקום אחד.
          </p>
        </div>
        <a href={COMMUNITY_GROUP_LINK} target="_blank" rel="noreferrer">
          <Button variant="success" className="whitespace-nowrap">הצטרפו לקבוצה</Button>
        </a>
      </div>
    </section>
  );
}
