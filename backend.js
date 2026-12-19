/* SAHM — طبقة الاتصال بـ Supabase (بدون أي مكتبات خارجية)
   كل العمليات عبر دوال RPC المحمية؛ لا يوجد وصول مباشر للجداول. */
(function () {
  const cfg = window.SAHM_BACKEND_CONFIG || {};
  const URL_BASE = String(cfg.supabaseUrl || "").replace(/\/+$/, "");
  const KEY = String(cfg.supabaseKey || "");
  const enabled = () => Boolean(URL_BASE && KEY);

  /* ---------- تخزين محلي آمن ---------- */
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem(k);
        return v ? JSON.parse(v) : d;
      } catch (_) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (_) {}
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (_) {}
    },
  };

  /* ---------- طلب شبكة مع مهلة ---------- */
  async function http(url, options) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    let res;
    try {
      res = await fetch(url, { ...options, signal: ctrl.signal });
    } catch (_) {
      const e = new Error("network");
      e.code = "network";
      throw e;
    } finally {
      clearTimeout(timer);
    }
    let data = null;
    const text = await res.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (_) {
        data = null;
      }
    }
    if (!res.ok) {
      const msg = (data && (data.message || data.error_description || data.msg || data.error)) || res.statusText || "error";
      const e = new Error(msg);
      e.code = msg;
      e.status = res.status;
      throw e;
    }
    return data;
  }

  /* ---------- جلسات الدخول: التيم والعملاء منفصلتان تماماً ---------- */
  const emitCustomerAuth = () => {
    try {
      document.dispatchEvent(new CustomEvent("sahm:customer-auth"));
    } catch (_) {}
  };
  const mkSession = (key, onChange) => ({
    get: () => store.get(key, null),
    set(s) {
      store.set(key, s);
      if (onChange) onChange();
    },
    clear() {
      const had = store.get(key, null) !== null;
      store.del(key);
      if (had && onChange) onChange(); // حدث واحد فقط حتى لو فشلت عدة طلبات معاً
    },
  });
  const session = mkSession("sahm_team_session_v1");
  const csession = mkSession("sahm_customer_session_v1", emitCustomerAuth);

  function authHeaders(token) {
    return { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token };
  }

  function saveTokens(data, email, sess) {
    const s = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      email: (data.user && data.user.email) || email || "",
    };
    (sess || session).set(s);
    return s;
  }

  async function teamLogin(email, password) {
    const data = await http(`${URL_BASE}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: authHeaders(KEY),
      body: JSON.stringify({ email, password }),
    });
    const s = saveTokens(data, email);
    // تأكد أن الحساب ضمن التيم فعلاً (team_me تعيد صلاحياته؛ لو لم يُشغَّل ملف الفريق بعد نرجع للفحص القديم)
    try {
      try {
        await rpcRaw("team_me", {}, s.access_token);
      } catch (e1) {
        if (e1.status === 404 || /team_me|schema cache/i.test(e1.code || "")) {
          await rpcRaw("team_list_orders", {}, s.access_token);
        } else {
          throw e1;
        }
      }
    } catch (e) {
      session.clear();
      if (e.code === "forbidden") {
        const err = new Error("forbidden");
        err.code = "forbidden";
        throw err;
      }
      throw e;
    }
    return s;
  }

  // توكن صالح لجلسة معيّنة (يجدّده تلقائياً قبل انتهائه)
  async function tokenFor(sess) {
    let s = sess.get();
    if (!s) {
      const e = new Error("auth");
      e.code = "auth";
      throw e;
    }
    if (s.expires_at - Date.now() < 60000) {
      try {
        const data = await http(`${URL_BASE}/auth/v1/token?grant_type=refresh_token`, {
          method: "POST",
          headers: authHeaders(KEY),
          body: JSON.stringify({ refresh_token: s.refresh_token }),
        });
        s = saveTokens(data, s.email, sess);
      } catch (e) {
        if (e.code === "network") throw e;
        sess.clear();
        const err = new Error("auth");
        err.code = "auth";
        throw err;
      }
    }
    return s.access_token;
  }
  const teamToken = () => tokenFor(session);

  function teamLogout() {
    session.clear();
  }

  /* ---------- RPC ---------- */
  function rpcRaw(fn, args, token) {
    return http(`${URL_BASE}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: authHeaders(token || KEY),
      body: JSON.stringify(args || {}),
    });
  }

  const pub = (fn, args) => {
    if (!enabled()) return Promise.reject(Object.assign(new Error("disabled"), { code: "disabled" }));
    return rpcRaw(fn, args, KEY);
  };
  const team = async (fn, args) => {
    if (!enabled()) throw Object.assign(new Error("disabled"), { code: "disabled" });
    const token = await teamToken();
    try {
      return await rpcRaw(fn, args, token);
    } catch (e) {
      if (e.status === 401) {
        session.clear();
        throw Object.assign(new Error("auth"), { code: "auth" });
      }
      throw e;
    }
  };

  /* ---------- حسابات العملاء ---------- */
  const cust = async (fn, args) => {
    if (!enabled()) throw Object.assign(new Error("disabled"), { code: "disabled" });
    const token = await tokenFor(csession);
    try {
      return await rpcRaw(fn, args, token);
    } catch (e) {
      if (e.status === 401) {
        csession.clear();
        throw Object.assign(new Error("auth"), { code: "auth" });
      }
      throw e;
    }
  };
  // طلب على واجهة المستخدم في Supabase Auth بتوكن العميل (قراءة/تعديل بياناته)
  async function custAuthCall(method, body) {
    const token = await tokenFor(csession);
    try {
      return await http(`${URL_BASE}/auth/v1/user`, {
        method,
        headers: authHeaders(token),
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      if (e.status === 401) {
        csession.clear();
        throw Object.assign(new Error("auth"), { code: "auth" });
      }
      throw e;
    }
  }
  const customer = {
    session: csession.get,
    isLoggedIn: () => Boolean(csession.get()),
    // تسجيل حساب جديد. يرجع {session:true} إن دخل فوراً، أو {session:false} لو المشروع يطلب تأكيد البريد
    async signup(email, password, meta) {
      if (!enabled()) throw Object.assign(new Error("disabled"), { code: "disabled" });
      const data = await http(`${URL_BASE}/auth/v1/signup`, {
        method: "POST",
        headers: authHeaders(KEY),
        body: JSON.stringify({ email, password, data: meta || {} }),
      });
      if (data && data.access_token) {
        saveTokens(data, email, csession);
        return { session: true };
      }
      return { session: false };
    },
    async login(email, password) {
      if (!enabled()) throw Object.assign(new Error("disabled"), { code: "disabled" });
      const data = await http(`${URL_BASE}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: authHeaders(KEY),
        body: JSON.stringify({ email, password }),
      });
      return saveTokens(data, email, csession);
    },
    logout: () => csession.clear(),
    getUser: () => custAuthCall("GET"),
    updateProfile: (meta) => custAuthCall("PUT", { data: meta }),
    changePassword: (password) => custAuthCall("PUT", { password }),
    myOrders: () => cust("my_orders", {}),
    claimOrder: (code, secret) => cust("claim_order", { p_code: code, p_secret: secret }),
  };

  // رفع الطلب: لو العميل داخل بحسابه يُربط الطلب به، وإن انتهت جلسته يُرفع كزائر عادي
  async function createOrder(o) {
    const args = {
      p_name: o.name,
      p_contact: o.contact,
      p_service: o.service,
      p_timeline: o.timeline || null,
      p_details: o.details,
      p_links: o.links || null,
      p_lang: o.lang || "ar",
    };
    if (csession.get()) {
      try {
        return await rpcRaw("create_order", args, await tokenFor(csession));
      } catch (e) {
        if (e.status !== 401 && e.code !== "auth") throw e;
        csession.clear();
      }
    }
    return pub("create_order", args);
  }

  /* ---------- طلبات هذا الجهاز ---------- */
  const MY_KEY = "sahm_my_orders_v1";
  const SEEN_KEY = "sahm_seen_v1";
  const my = {
    list: () => store.get(MY_KEY, []),
    add(entry) {
      const list = my.list().filter((o) => o.code !== entry.code);
      list.unshift(entry);
      store.set(MY_KEY, list.slice(0, 30));
    },
    find: (code) => my.list().find((o) => o.code === code) || null,
    remove(code) {
      store.set(MY_KEY, my.list().filter((o) => o.code !== code));
    },
    getSeen: () => store.get(SEEN_KEY, {}),
    setSeen(code, sig) {
      const seen = my.getSeen();
      seen[code] = sig;
      store.set(SEEN_KEY, seen);
    },
  };

  window.SAHM_BACKEND = {
    enabled,
    my,
    createOrder,
    customer,
    // المحتوى المنشور من لوحة الأدمن (عام للجميع). known = رقم النسخة المخزّنة عند الزائر
    getSiteContent: (known) => pub("get_site_content", { p_known: known == null ? null : known }),
    getOrder: (code, secret) => pub("get_order", { p_code: code, p_secret: secret }),
    sendMessage: (code, secret, body) => pub("client_send_message", { p_code: code, p_secret: secret, p_body: body }),
    cancelOrder: (code, secret) => pub("client_cancel_order", { p_code: code, p_secret: secret }),
    rateOrder: (code, secret, rating, review) =>
      pub("client_rate_order", { p_code: code, p_secret: secret, p_rating: rating, p_review: review || null }),
    team: {
      session: session.get,
      isLoggedIn: () => Boolean(session.get()),
      login: teamLogin,
      logout: teamLogout,
      // صلاحياتي: {email,name,is_owner,perms[]}. لو لم يُشغَّل supabase-team.sql نعتبره مالكاً بكل الصلاحيات (السلوك القديم)
      me: async () => {
        try {
          return await team("team_me", {});
        } catch (e) {
          if (e.status === 404 || /team_me|schema cache/i.test(e.code || "")) {
            const s = session.get() || {};
            return {
              email: s.email || "",
              name: null,
              is_owner: true,
              legacy: true,
              perms: ["orders_view", "orders_manage", "content", "team"],
            };
          }
          throw e;
        }
      },
      members: () => team("team_members", {}),
      saveMember: (email, name, perms, active) =>
        team("team_upsert_member", { p_email: email, p_name: name || null, p_perms: perms || [], p_active: active !== false }),
      removeMember: (email) => team("team_remove_member", { p_email: email }),
      listOrders: () => team("team_list_orders", {}),
      getOrder: (id) => team("team_get_order", { p_id: id }),
      setStatus: (id, status, extra) =>
        team("team_set_status", {
          p_id: id,
          p_status: status,
          p_note: extra && extra.note !== undefined ? extra.note : null,
          p_quote: extra && extra.quote !== undefined ? extra.quote : null,
          p_due: extra && extra.due !== undefined ? extra.due : null,
          p_delivery: extra && extra.delivery !== undefined ? extra.delivery : null,
        }),
      sendMessage: (id, body) => team("team_send_message", { p_id: id, p_body: body }),
      // إدارة محتوى الموقع (لوحة الأدمن)
      saveSite: (value, expectedVersion) =>
        team("admin_save_site_content", {
          p_value: value,
          p_expected: expectedVersion == null ? null : expectedVersion,
        }),
      // تغيير كلمة سر حساب الفريق (من لوحة الأدمن)
      changePassword: async (password) => {
        const token = await teamToken();
        try {
          return await http(`${URL_BASE}/auth/v1/user`, {
            method: "PUT",
            headers: authHeaders(token),
            body: JSON.stringify({ password }),
          });
        } catch (e) {
          if (e.status === 401) {
            session.clear();
            throw Object.assign(new Error("auth"), { code: "auth" });
          }
          throw e;
        }
      },
      siteHistory: () => team("admin_site_history", {}),
      restoreSite: (id) => team("admin_restore_site_content", { p_id: id }),
      resetSite: () => team("admin_reset_site_content", {}),
    },
  };
})();
