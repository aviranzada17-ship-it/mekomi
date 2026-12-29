import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

type PushPayload =
  | { kind: "community_post"; postId: string }
  | { kind: "business_lead"; businessId: string; channel: "phone" | "whatsapp" }
  | { kind: "business_review"; businessId: string };

// The app calls this from the browser, on another origin. Without these headers
// (and an answer to the OPTIONS preflight) the browser blocks every call.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Stored in push_subscriptions.settlement_id by people following the whole
// area. NULL means "no community updates" (business owners' own alerts only).
const WHOLE_AREA = "all";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  const response = await handle(req);
  for (const [key, value] of Object.entries(corsHeaders)) response.headers.set(key, value);
  return response;
});

async function handle(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  try {
    const payload = (await req.json()) as PushPayload;

    let userId: string | null = null;
    let settlementId: string | null = null;
    let title = "מרחב 90";
    let body = "";
    let url = "/";

    if (payload.kind === "community_post") {
      const { data: post } = await supabase
        .from("community_posts")
        .select("title, body, settlement_id")
        .eq("id", payload.postId)
        .single();
      if (!post) return new Response("Post not found", { status: 404 });
      settlementId = post.settlement_id;
      title = "📋 עדכון חדש בלוח הקהילתי";
      body = `${post.title}: ${post.body}`.slice(0, 120);
      url = "/community";
    } else if (payload.kind === "business_lead") {
      const { data: business } = await supabase
        .from("businesses")
        .select("name, owner_id")
        .eq("id", payload.businessId)
        .single();
      if (!business?.owner_id) return new Response("Business not found", { status: 404 });
      userId = business.owner_id;
      title = "📞 פנייה חדשה!";
      body = `מישהו רוצה ליצור קשר עם ${business.name} ${payload.channel === "whatsapp" ? "בוואטסאפ" : "בטלפון"}`;
      url = "/dashboard";
    } else if (payload.kind === "business_review") {
      const { data: business } = await supabase
        .from("businesses")
        .select("name, owner_id")
        .eq("id", payload.businessId)
        .single();
      if (!business?.owner_id) return new Response("Business not found", { status: 404 });
      userId = business.owner_id;
      title = "⭐ ביקורת חדשה!";
      body = `קיבלתם ביקורת חדשה על ${business.name}`;
      url = "/dashboard";
    } else {
      return new Response("Unknown kind", { status: 400 });
    }

    const { data: secrets } = await supabase
      .from("app_secrets")
      .select("key, value")
      .in("key", ["vapid_public_key", "vapid_private_key"]);
    const publicKey = secrets?.find((s) => s.key === "vapid_public_key")?.value;
    const privateKey = secrets?.find((s) => s.key === "vapid_private_key")?.value;
    if (!publicKey || !privateKey) {
      return new Response("VAPID keys not configured", { status: 500 });
    }
    webpush.setVapidDetails("mailto:support@merchav90.app", publicKey, privateKey);

    let query = supabase.from("push_subscriptions").select("*");
    query = userId ? query.eq("user_id", userId) : query.in("settlement_id", [settlementId!, WHOLE_AREA]);
    const { data: subs, error } = await query;
    if (error) throw error;

    const notificationPayload = JSON.stringify({ title, body, url });

    const results = await Promise.allSettled(
      (subs ?? []).map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            notificationPayload,
          );
        } catch (err) {
          const statusCode = (err as { statusCode?: number }).statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await supabase.from("push_subscriptions").delete().eq("id", s.id);
          }
          throw err;
        }
      }),
    );

    return new Response(JSON.stringify({ sent: results.length }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(String(e), { status: 500 });
  }
}
