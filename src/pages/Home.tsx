import { Link } from "react-router-dom";
import { Hero } from "../components/Hero";
import { RouteStrip } from "../components/RouteStrip";
import { StoriesRow } from "../components/StoriesRow";
import { CommunityUpdates } from "../components/CommunityUpdates";
import { AdCarousel } from "../components/AdCarousel";
import { BusinessCard } from "../components/BusinessCard";
import { CategoryCard } from "../components/CategoryCard";
import { CardCarousel, CarouselItem } from "../components/CardCarousel";
import { GallerySection } from "../components/GallerySection";
import { RaffleSection } from "../components/RaffleSection";
import { WhatsappBanner } from "../components/WhatsappBanner";
import { FaqAccordion } from "../components/FaqAccordion";
import { MissionStatement } from "../components/MissionStatement";
import { Footer } from "../components/Footer";
import { Button } from "../components/ui/Button";
import { categories } from "../data/categories";
import { useBusinesses } from "../context/BusinessesContext";

export function Home() {
  const { businesses } = useBusinesses();

  const liveBusinesses = businesses.filter((b) => b.template !== "listing");
  const apartments = businesses.filter((b) => b.categoryId === "rentals" || b.categoryId === "sales");
  const jobs = businesses.filter((b) => b.categoryId === "jobs");

  const byRecency = (a: (typeof businesses)[number], b: (typeof businesses)[number]) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

  const featured = [...liveBusinesses].filter((b) => b.isFeatured || b.isPremium).sort(byRecency).slice(0, 8);
  const recentBusinesses = [...liveBusinesses].sort(byRecency).slice(0, 8);
  const recentApartments = [...apartments].sort(byRecency).slice(0, 6);
  const recentJobs = [...jobs].sort(byRecency).slice(0, 6);

  const countByCategory = (categoryId: string) =>
    businesses.filter((b) => b.categoryId === categoryId).length;

  const inviteBusiness = () => {
    const url = window.location.origin;
    const message = `היי! ראיתי את "מרחב 90" - פלטפורמת הפרסום של הבקעה, עמק המעיינות ועמק הירדן, וחשבתי עליכם. אפשר לפרסם עסק בחינם תוך כמה דקות: ${url}/new-business`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <>
      <Hero />
      <RouteStrip />
      <StoriesRow />
      <CommunityUpdates />

      <section className="mx-auto grid max-w-5xl gap-2 px-4 pt-6 sm:grid-cols-3">
        {[
          { to: "/request", title: "🔧 דרוש לי שירות", text: "בעלי מקצוע לפי קרבה אליכם" },
          { to: "/community", title: "📋 לוח קהילתי", text: "אבדות ומציאות, טרמפים ויד שנייה" },
          { to: "/jobs", title: "💼 דרושים", text: "משרות ומחפשי עבודה באזור" },
        ].map((item) => (
          <Link key={item.to} to={item.to} className="rounded-2xl bg-surface p-4 shadow-soft hover:brightness-95">
            <span className="block text-sm font-bold text-ink">{item.title}</span>
            <span className="mt-0.5 block text-xs text-muted">{item.text}</span>
          </Link>
        ))}
      </section>

      <AdCarousel />

      {featured.length > 0 && (
        <CardCarousel eyebrow="נבחרו בשבילכם" title="עסקים מומלצים" linkLabel="הצג הכל" linkTo="/search?filter=featured">
          {featured.map((b) => (
            <CarouselItem key={b.id}>
              <BusinessCard business={b} />
            </CarouselItem>
          ))}
        </CardCarousel>
      )}

      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-ink">קטגוריות</h2>
          <Link to="/search" className="text-sm font-semibold text-spring">כל הקטגוריות ←</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories
            .filter((c) => c.template !== "listing")
            .map((c) => (
              <CategoryCard key={c.id} category={c} count={countByCategory(c.id)} />
            ))}
        </div>
      </section>

      {recentBusinesses.length > 0 && (
        <CardCarousel eyebrow="חדש באזור" title="עסקים שנוספו לאחרונה" linkLabel="כל העסקים" linkTo="/search">
          {recentBusinesses.map((b) => (
            <CarouselItem key={b.id}>
              <BusinessCard business={b} />
            </CarouselItem>
          ))}
        </CardCarousel>
      )}

      {recentApartments.length > 0 && (
        <CardCarousel eyebrow="נדל״ן" title="דירות שנוספו לאחרונה" linkLabel="כל הדירות" linkTo="/search?view=realestate">
          {recentApartments.map((b) => (
            <CarouselItem key={b.id}>
              <BusinessCard business={b} />
            </CarouselItem>
          ))}
        </CardCarousel>
      )}

      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-spring">
              <span>💼</span>
              תעסוקה
            </div>
            <h2 className="font-display text-xl font-bold text-ink">דרושים באזור</h2>
          </div>
          <Link to="/jobs" className="hidden text-sm font-semibold text-spring sm:inline">ללוח הדרושים המלא ←</Link>
        </div>

        {recentJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentJobs.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">כרגע אין משרות פתוחות - חזרו לבדוק בקרוב.</p>
        )}

        <div className="mt-4 flex flex-col items-start gap-3 rounded-[18px] bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink">מעסיקים ומחפשי עבודה - הלוח המלא עם סינון לפי יישוב והיקף משרה מחכה לכם.</p>
          <Link to="/jobs">
            <Button size="sm">ללוח הדרושים ←</Button>
          </Link>
        </div>
      </section>

      <GallerySection />

      <section className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-[22px] bg-surface p-6 shadow-soft sm:p-8">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-spring">
            <span>💡</span>
            יועץ עסקי קטן, בלי התחייבות
          </div>
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
            יש לכם עסק באזור? ככה נראית נוכחות שעובדת.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            תושבים באזור כבר מחפשים מה שאתם מציעים - השאלה היא רק אם הם ימצאו אתכם או את המתחרה.
            דף עסק מסודר עם תמונות, שעות פתיחה ודרכי יצירת קשר הוא הצעד הראשון. משם, לייקים
            מתושבים שאהבו את השירות שלכם מעלים אתכם בדירוג החיפוש - בלי לשלם שקל.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-bg p-3 text-sm">
              <div className="mb-1 text-lg">👁️</div>
              <div className="font-bold text-ink">נראים לתושבים</div>
              <div className="text-xs text-muted">מופיעים בחיפוש ובקטגוריה הרלוונטית לכם</div>
            </div>
            <div className="rounded-xl bg-bg p-3 text-sm">
              <div className="mb-1 text-lg">❤️</div>
              <div className="font-bold text-ink">עולים בדירוג עם לייקים</div>
              <div className="text-xs text-muted">ככל שתקבלו יותר לייקים, כך תופיעו גבוה יותר</div>
            </div>
            <div className="rounded-xl bg-bg p-3 text-sm">
              <div className="mb-1 text-lg">🤖</div>
              <div className="font-bold text-ink">עזרה עם AI, בקצב שלכם</div>
              <div className="text-xs text-muted">מוזמנים לבקש שנעזור בכתיבה, תמונות ופרסום נוסף</div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to="/new-business">
              <Button size="md">פרסמו את העסק בחינם</Button>
            </Link>
            <button
              onClick={inviteBusiness}
              className="text-sm font-bold text-spring hover:underline"
            >
              📤 מכירים עסק שעדיין לא כאן? הזמינו אותם
            </button>
          </div>
        </div>
      </section>

      <RaffleSection />

      <WhatsappBanner />
      <FaqAccordion />
      <MissionStatement />
      <Footer />
    </>
  );
}
