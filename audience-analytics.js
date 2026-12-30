import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.95.0/+esm";

const SUPABASE_URL = "https://mgmzfayowrhkytzledkg.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_eLD5aF234qYaF9XF-Andkw_lDQJJKhs";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

function getSessionId() {
  const key = "legacy_media_audience_session";
  try {
    let value = sessionStorage.getItem(key);
    if (!value) {
      value = crypto.randomUUID();
      sessionStorage.setItem(key, value);
    }
    return value;
  } catch {
    return crypto.randomUUID();
  }
}

function cleanParam(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) || null : null;
}

async function getVisitorContext() {
  try {
    const { data } = await supabase.auth.getSession();
    const user = data?.session?.user || null;
    const role = user?.app_metadata?.role || "";
    const isInternal = ["admin", "editor", "reporter", "publisher"].includes(role);
    const metadata = user?.user_metadata || {};
    const visitorName = cleanParam(metadata.display_name || metadata.full_name || "", 80);
    return {
      user_id: user?.id || null,
      visitor_name: user ? visitorName : null,
      is_internal: isInternal
    };
  } catch {
    return { user_id: null, visitor_name: null, is_internal: false };
  }
}

async function recordPageView() {
  try {
    const path = (location.pathname.replace(/\\/+$/, "") || "/").slice(0, 180);
    const debounceKey = "legacy_media_viewed_" + path;
    const now = Date.now();
    const previous = Number(sessionStorage.getItem(debounceKey) || 0);
    if (previous && now - previous < 30000) return;
    sessionStorage.setItem(debounceKey, String(now));

    let referrerHost = null;
    if (document.referrer) {
      try {
        const host = new URL(document.referrer).hostname.toLowerCase();
        if (host && host !== location.hostname) referrerHost = host.slice(0, 180);
      } catch {}
    }

    const params = new URLSearchParams(location.search);
    const visitor = await getVisitorContext();
    const source = cleanParam(params.get("utm_source"), 100) || referrerHost || "Direct / unknown";
    const medium = cleanParam(params.get("utm_medium"), 100);
    const campaign = cleanParam(params.get("utm_campaign"), 160);
    const campaignContent = cleanParam(params.get("utm_content"), 160);

    const { error } = await supabase.from("audience_page_views").insert({
      visitor_session_id: getSessionId(),
      identity_classified: true,
      page_path: path,
      referrer_host: referrerHost,
      user_id: visitor.user_id,
      visitor_name: visitor.visitor_name,
      is_internal: visitor.is_internal,
      source,
      medium,
      campaign,
      campaign_content: campaignContent
    });
    if (error) {
      try { sessionStorage.removeItem(debounceKey); } catch {}
    }
  } catch {
    // Analytics must never interfere with reading the website.
  }
}

recordPageView();

async function recordEngagement(eventType) {
  try {
    const visitor = await getVisitorContext();
    const path = (location.pathname.replace(/\\/+$/, "") || "/").slice(0, 180);
    await supabase.from("audience_engagement_events").insert({
      visitor_session_id: getSessionId(),
      identity_classified: true,
      page_path: path,
      event_type: eventType,
      is_internal: visitor.is_internal
    });
  } catch {}
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("#shareWhatsApp, #shareFacebook, #shareX, #copyStoryLink");
  if (!target) return;
  const eventType = ({
    shareWhatsApp: "share_whatsapp",
    shareFacebook: "share_facebook",
    shareX: "share_x",
    copyStoryLink: "copy_link"
  })[target.id];
  if (eventType) recordEngagement(eventType);
});
