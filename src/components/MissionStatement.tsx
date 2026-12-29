export function MissionStatement() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="rounded-[22px] bg-palm-deep p-6 text-white shadow-soft sm:p-10">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-gold">
          <span>✦</span>
          האני מאמין שלנו
        </div>
        <h2 className="font-display text-xl font-bold leading-snug sm:text-2xl">
          אנחנו כאן כדי לחזק את העסקים באזור שלנו - ולגרום לזה להרגיש פשוט.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80">
          מרחב 90 נולדה מתוך אמונה אחת, פשוטה: לעסק הקטן ברחוב שלכם מגיע בדיוק אותה נראות שיש
          לרשתות הגדולות - לא פחות. אנחנו לא פה להחליף את מה שאתם כבר עושים טוב, אלא לתת לו
          במה שעובדת בשבילכם מהיום הראשון.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-white/10 p-4">
            <div className="mb-1 text-lg">⚙️</div>
            <div className="font-bold">אוטומטי</div>
            <div className="mt-1 text-xs text-white/75">
              דף שמתעדכן לבד, דירוג שזז לפי המציאות, התראות שמגיעות בזמן - בלי שתצטרכו לגעת בכלום.
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-4">
            <div className="mb-1 text-lg">👀</div>
            <div className="font-bold">מוכר</div>
            <div className="mt-1 text-xs text-white/75">
              לייק, ביקורת וצפייה הופכים כל עסק קטן לשם מוכר בשכונה - לא עוד מודעה שנעלמת בפיד.
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-4">
            <div className="mb-1 text-lg">🤝</div>
            <div className="font-bold">נגיש</div>
            <div className="mt-1 text-xs text-white/75">
              כל עסק וכל תושב, באותה אפליקציה אחת - בלי להתקין כלום ובלי צורך להבין בטכנולוגיה.
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-white/70">
          אנחנו עדיין בתחילת הדרך, ובונים את זה צעד אחר צעד יחד עם העסקים והתושבים באזור. כל
          הערה, בקשה או ביקורת שתשתפו אותנו - עוזרת לנו לעשות את זה טוב יותר.
        </p>
      </div>
    </section>
  );
}
