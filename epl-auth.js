/* EPL: browser-side storage choices for the existing Supabase Auth server sessions. */
(function (root) {
  "use strict";
  const MODE_KEY = "epl.auth.session-mode.v1";
  const set = (store, key, value) => { try { store.setItem(key, value); return true; } catch (_) { return false; } };
  const get = (store, key) => { try { return store.getItem(key); } catch (_) { return null; } };
  const sessionStore = () => { try { return root.sessionStorage; } catch (_) { return null; } };
  const storageAvailable = () => {
    try { const s=root.localStorage; const k="epl.auth.storage-check"; s.setItem(k,"1"); s.removeItem(k); return true; } catch (_) { return false; }
  };
  function mode() { return get(sessionStore(), MODE_KEY) === "temporary" || !storageAvailable() ? "temporary" : "persistent"; }
  function selectMode(remember) {
    const desired = remember && storageAvailable() ? "persistent" : "temporary";
    if (!set(sessionStore(), MODE_KEY, desired) && desired === "temporary") {
      throw new Error("Dieser Browser kann keine temporäre Sitzung speichern.");
    }
    return desired;
  }
  function createClient(supabase, url, key) {
    const auth = {persistSession:true, autoRefreshToken:true, detectSessionInUrl:true};
    if (mode() === "temporary") {
      const projectRef = new URL(url).hostname.split(".")[0];
      auth.storageKey = "sb-" + projectRef + "-auth-token-epl-temporary";
      const s = sessionStore();
      if (!s) throw new Error("Der Browser erlaubt keine Sitzungsspeicherung.");
      auth.storage = s;
    }
    // The persistent mode uses the SDK's existing default key unchanged:
    // existing authenticated users keep their valid server-issued session.
    return supabase.createClient(url, key, {auth});
  }
  root.EPLAuth = Object.freeze({mode,selectMode,createClient,storageAvailable});
})(window);
