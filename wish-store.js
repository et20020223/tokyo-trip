// Only the signed-in account's last confirmed server snapshot is kept offline.
const wishStore = (() => {
  const config = window.tokyoCloud || {};
  const enabled = !!(config.url && config.publishableKey && window.supabase);
  const authKey = "tokyo-trip-auth-v1";
  const intentKey = "tokyo-trip-oauth";
  let client,
    user = null,
    rows = [],
    photos = new Map(),
    lastSync = 0,
    generation = 0;
  let refreshing = false,
    writing = false,
    offlineReady = false,
    failed = false;
  let update = () => {};
  let lastRender = "";
  function paint(reset = false) {
    const signature = JSON.stringify([
      user?.id,
      rows.map((r) => [r.id, r.revision]),
      [...photos.keys()],
      navigator.onLine,
      failed,
      offlineReady,
    ]);
    if (reset || signature !== lastRender) {
      lastRender = signature;
      update(reset);
    } else {
      const status = document.getElementById("wishSync");
      if (status) status.textContent = wishStore.status;
    }
  }
  const valid = () => user && navigator.onLine;
  const bucket = () => client.storage.from("tokyo-wishes");
  const table = () => client.from("tokyo_wishes");
  const conflict = "其他裝置已變更這筆收藏。請關閉視窗並重新同步，再確認內容。";
  const cacheKey = (id) => config.url + "/" + id;

  async function cache(key, value) {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("tokyo-trip-wishes", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("accounts");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(
          "accounts",
          value === undefined ? "readonly" : "readwrite",
        );
        const store = tx.objectStore("accounts");
        const req =
          value === undefined
            ? store.get(key)
            : value === null
              ? store.delete(key)
              : store.put(value, key);
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }
  async function persist(token) {
    if (token !== generation || !user) return;
    const id = user.id;
    const used = new Set(rows.map((r) => r.photo_path));
    photos = new Map([...photos].filter(([path]) => used.has(path)));
    try {
      await cache(cacheKey(id), { rows, photos, lastSync });
      if (token === generation) offlineReady = true;
    } catch {
      if (token === generation) offlineReady = false;
    }
  }
  async function changeAccount(next) {
    if (next?.id === user?.id) return;
    const old = user,
      token = ++generation;
    user = next || null;
    rows = [];
    photos = new Map();
    lastSync = 0;
    failed = refreshing = writing = offlineReady = false;
    paint(true);
    if (old) await cache(cacheKey(old.id), null).catch(() => {});
    if (!next || token !== generation) return;
    const local = await cache(cacheKey(next.id)).catch(() => null);
    if (token !== generation) return;
    if (local && !lastSync) {
      ({ rows, photos, lastSync } = local);
      offlineReady = true;
      paint();
    }
    await refresh();
  }

  async function refresh() {
    if (!valid() || refreshing || writing) return;
    const token = generation,
      id = user.id;
    refreshing = true;
    try {
      const all = [];
      for (let start = 0; ; ) {
        const { data, error } = await table()
          .select("*")
          .eq("user_id", id)
          .order("id")
          .range(start, start + 199);
        if (token !== generation) return;
        if (error) throw error;
        all.push(...data);
        if (data.length < 200) break;
        start += data.length;
      }
      // Repair only fields we can recover from the saved record or original URL.
      // Compare revisions so an edit on another device wins over this update.
      for (const [index, row] of all.entries()) {
        if (token !== generation) return;
        const details = mapImport.repairSaved(row.details);
        if (!details) continue;
        const { data, error } = await table()
          .update({ details, revision: crypto.randomUUID() })
          .eq("user_id", id)
          .eq("id", row.id)
          .eq("revision", row.revision)
          .select();
        if (token !== generation) return;
        if (!error && data?.length) all[index] = data[0];
      }
      rows = all.sort((a, b) => b.created_at.localeCompare(a.created_at));
      lastSync = Date.now();
      failed = false;
      if (token !== generation) return;
      paint();
      // Photos may be slow. Make the itinerary readable before fetching them.
      const missing = all.filter(
        (r) => r.photo_path && !photos.has(r.photo_path),
      );
      if (missing.length) await persist(token);
      if (token !== generation) return;
      for (const { photo_path: path } of missing) {
        if (!path || photos.has(path) || !path.startsWith(id + "/")) continue;
        const { data } = await bucket().download(path);
        if (token !== generation) return;
        if (data) photos.set(path, data);
      }
      await persist(token);
    } catch {
      if (token === generation) failed = true;
    } finally {
      if (token === generation) {
        refreshing = false;
        paint();
      }
    }
  }

  async function commit(id, previous, details, file, removePhoto = false) {
    if (!valid()) throw new Error("離線時可查看收藏，請連線後再儲存。");
    if (writing) throw new Error("正在儲存上一筆變更，請稍候。");
    // Invalidate any older read in flight. Never reapply an old revision on conflict.
    const token = ++generation,
      uid = user.id;
    writing = true;
    refreshing = false;
    const old = previous?.photo_path;
    let uploaded,
      confirmed = false;
    try {
      if (file) {
        const suffix = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        }[file.type];
        if (!suffix || file.size > 3145728)
          throw new Error("請選擇 3 MB 內的 JPG、PNG 或 WebP 照片。");
        const path = uid + "/" + crypto.randomUUID() + "." + suffix;
        const { error } = await bucket().upload(path, file);
        if (error) throw new Error("照片上傳失敗，請確認網路後再試。");
        uploaded = path;
      }
      if (token !== generation) throw new Error("帳號已切換。");
      const photo_path = uploaded || (!removePhoto && old) || null;
      const values = { details, photo_path, revision: crypto.randomUUID() };
      const query = previous
        ? (details ? table().update(values) : table().delete())
            .eq("user_id", uid)
            .eq("id", id)
            .eq("revision", previous.revision)
        : table().insert({ ...values, id, user_id: uid });
      const { error, data } = await query.select();
      if (token !== generation) throw new Error("帳號已切換。");
      if (error || !data?.length) {
        if (error?.code === "23505" || !error) {
          if (uploaded) await bucket().remove([uploaded]);
          throw new Error(conflict);
        }
        throw new Error("雲端未確認儲存，請重新同步後再試。");
      }
      confirmed = true;
      rows = rows.filter((r) => r.id !== id);
      if (details) rows.unshift(data[0]);
      if (uploaded) photos.set(uploaded, file);
      await persist(token);
      if (token !== generation) return;
      paint();
      if (old && (!details || old !== photo_path)) {
        const { error } = await bucket().remove([old]);
        if (error) notify("收藏已更新，但舊照片清除失敗。");
      }
    } finally {
      if (token === generation) {
        writing = false;
        if (!confirmed) failed = true;
        refresh();
      }
    }
  }

  async function login(intent) {
    if (!client) throw new Error("Google 登入尚未啟用。");
    if (!navigator.onLine) throw new Error("請連線後再登入。");
    sessionStorage.setItem(
      intentKey,
      JSON.stringify({ ...intent, hash: location.hash, at: Date.now() }),
    );
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: new URL("./", location.href).href,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) throw new Error("無法開啟 Google 登入，請稍後重試。");
  }

  async function start(render, resume) {
    update = render;
    if (!enabled) return;
    client = window.supabase.createClient(config.url, config.publishableKey, {
      auth: {
        flowType: "pkce",
        storageKey: authKey,
        detectSessionInUrl: false,
        persistSession: true,
      },
    });
    const params = new URLSearchParams(location.search);
    let intent;
    if (
      params.has("code") ||
      params.has("error") ||
      location.hash.startsWith("#error=")
    ) {
      try {
        intent = JSON.parse(sessionStorage.getItem(intentKey));
        sessionStorage.removeItem(intentKey);
        history.replaceState(
          null,
          "",
          location.pathname +
            (/^#[\w-]+$/.test(intent?.hash) ? intent.hash : "#saved"),
        );
        window.dispatchEvent(new HashChangeEvent("hashchange"));
        if (!params.has("code") || !intent || Date.now() - intent.at > 900000)
          throw Error();
        const { error } = await client.auth.exchangeCodeForSession(
          params.get("code"),
        );
        if (error) throw error;
      } catch {
        intent = null;
        notify("未完成登入，未新增收藏。");
      }
    }
    // Offline launch can outlast the access token. Only display cached data,
    // never use a locally read identity to authorize a server operation.
    if (!navigator.onLine) {
      try {
        await changeAccount(JSON.parse(localStorage.getItem(authKey))?.user);
      } catch {}
    }
    const { data } = await client.auth.getSession();
    if (navigator.onLine || data.session)
      await changeAccount(data.session?.user);
    client.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      setTimeout(() => changeAccount(session?.user), 0);
    });
    if (intent && user) await resume(intent);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", () => paint());
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh();
    });
    setInterval(() => {
      if (!document.hidden) refresh();
    }, 60000);
  }
  async function logout() {
    if (writing) throw new Error("請等收藏儲存完成再登出。");
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) throw new Error("登出失敗，請確認網路後重試。");
    await changeAccount(null);
  }
  return {
    start,
    enabled,
    login,
    logout,
    commit,
    refresh,
    get user() {
      return user;
    },
    get rows() {
      return rows;
    },
    get photos() {
      return photos;
    },
    get status() {
      if (!navigator.onLine)
        return lastSync
          ? "離線查看 · " +
              new Date(lastSync).toLocaleString("zh-TW", {
                month: "numeric",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }) +
              " 的資料"
          : "離線 · 尚無同步副本";
      if (failed) return "同步失敗，請重試";
      if (!lastSync) return "正在同步…";
      const time = new Date(lastSync).toLocaleTimeString("zh-TW", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      return (
        time +
        " 已同步" +
        (!offlineReady
          ? " · 無法離線儲存"
          : rows.some((r) => r.photo_path && !photos.has(r.photo_path))
            ? " · 照片未全部下載"
            : "")
      );
    },
  };
})();
