import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Business } from "../../types";
import { useBusinesses } from "../../context/BusinessesContext";
import { LISTING_DAYS, isProperty, listingEndDate } from "../../lib/property";
import { ConfirmDelete } from "../ConfirmDelete";
import { OwnerStats } from "../owner/OwnerStats";
import { Button } from "../ui/Button";

// What the person who published a job or a property sees on their own ad.
export function ListingOwnerBox({ listing }: { listing: Business }) {
  const { removeBusiness, updateBusiness } = useBusinesses();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const until = listing.listingDetails?.publishedUntil;
  const live = !until || new Date(until).getTime() > Date.now();

  const extend = async () => {
    setStatus("saving");
    const ok = await updateBusiness(listing.id, {
      listingDetails: { ...listing.listingDetails, publishedUntil: listingEndDate() },
    });
    setStatus(ok ? "saved" : "error");
  };

  return (
    <div className="rounded-2xl bg-surface p-4 shadow-soft">
      <div className="mb-3 rounded-xl bg-palm-deep p-4"><OwnerStats business={listing} /></div>
      <h2 className="font-bold text-ink">זו המודעה שלכם</h2>
      {until && (
        <p className="mt-1 text-sm text-muted">
          {live ? "מפורסמת עד " : "לא מוצגת לאחרים מאז "}
          {new Date(until).toLocaleDateString("he-IL")}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {isProperty(listing) && (
          <Link to={`/publish-property?edit=${encodeURIComponent(listing.id)}`}>
            <Button size="sm">עריכת המודעה</Button>
          </Link>
        )}
        <Button size="sm" variant="secondary" disabled={status === "saving"} onClick={extend}>
          {live ? "הארכה" : "פרסום מחדש"} ל-{LISTING_DAYS} יום
        </Button>
      </div>
      {status === "saved" && <p role="status" className="mt-2 text-sm font-semibold text-success">התאריך עודכן.</p>}
      {status === "error" && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">העדכון נכשל. בדקו את החיבור ונסו שוב.</p>}
      <div className="mt-3">
        <ConfirmDelete
          label="מחיקת המודעה"
          question="למחוק את המודעה לצמיתות?"
          onDelete={async () => {
            await removeBusiness(listing.id);
            navigate("/account");
          }}
        />
      </div>
    </div>
  );
}
