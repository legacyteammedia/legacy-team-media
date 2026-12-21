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

async function recordPageView() {
  try {
    const path = (location.pathname.replace(/\/+$/, "") || "/").slice(0, 180);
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

    const { error } = await supabase.from("audience_page_views").insert({
      visitor_session_id: getSessionId(),
      page_path: path,
      referrer_host: referrerHost
    });
    if (error) {
      try { sessionStorage.removeItem(debounceKey); } catch {}
    }
  } catch {
    // Analytics must never interfere with reading the website.
  }
}

recordPageView();

function recordEngagement(eventType) {
  try {
    const path = (location.pathname.replace(/\/+$/, "") || "/").slice(0, 180);
    supabase.from("audience_engagement_events").insert({
      visitor_session_id: getSessionId(),
      page_path: path,
      event_type: eventType
    }).then(() => {}).catch(() => {});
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
