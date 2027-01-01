import { supabase } from "./supabaseClient";

export type TermsDoc = "business" | "job" | "property";

// Change a document's version whenever its wording changes: business owners who
// approved an older version are asked to approve the new one in their area.
export const TERMS: Record<TermsDoc, { title: string; version: string; updated: string }> = {
  business: { title: "תקנון רישום עסקים", version: "2026-12-31", updated: "31.12.2026" },
  job: { title: "תקנון מודעות דרושים", version: "job-2027-01-01", updated: "1.1.2027" },
  property: { title: "תקנון מודעות דירה", version: "property-2027-01-01", updated: "1.1.2027" },
};

// Who runs the platform. Shown in the terms once filled in.
export const OPERATOR = { name: "", registrationNumber: "", address: "", phone: "", email: "" };

export async function recordTermsAcceptance(businessId: string, businessName: string, signerName: string, doc: TermsDoc = "business") {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("עדיין מתחברים לשרת. נסו שוב בעוד רגע.");
  const { error } = await supabase.from("terms_acceptances").insert({
    user_id: userId,
    business_id: businessId,
    business_name: businessName,
    signer_name: signerName.trim(),
    terms_version: TERMS[doc].version,
  });
  if (error) {
    console.error("Failed to record terms acceptance:", error.message); // eslint-disable-line no-console
    throw new Error("אישור התקנון לא נשמר. בדקו את החיבור לאינטרנט ונסו שוב.");
  }
}

export interface TermsAcceptance {
  signerName: string;
  acceptedAt: string;
}

export async function loadTermsAcceptance(businessId: string): Promise<TermsAcceptance | null> {
  const { data, error } = await supabase
    .from("terms_acceptances")
    .select("signer_name, accepted_at")
    .eq("business_id", businessId)
    .eq("terms_version", TERMS.business.version)
    .order("accepted_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  return data?.[0] ? { signerName: data[0].signer_name, acceptedAt: data[0].accepted_at } : null;
}
