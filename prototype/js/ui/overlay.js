// js/ui/overlay.js — HTML 오버레이 도우미, 기록 저장
"use strict";
/* =====================================================================
   ui/* — HTML 오버레이
   ===================================================================== */
const $ = (id) => document.getElementById(id);
const UI = {
  show(id, on) { $(id).hidden = !on; },
  toast(html, rare) {
    const box = $("toasts"), el = document.createElement("div");
    el.className = "toast" + (rare ? " rare" : ""); el.innerHTML = html; box.prepend(el);
    while (box.children.length > 4) box.lastChild.remove();
    setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 450); }, rare ? 3800 : 2600);
  },
  banner(main, sub) {
    const b = $("banner"); b.innerHTML = main + (sub ? `<small>${sub}</small>` : ""); b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
  },
  fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; },
};
const Save = {
  key: "dustbunny_proto_v1",
  load() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; } },
  save(d) { try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) {} },
};
