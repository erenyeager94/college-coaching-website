/* =========================================================
   script.js — All logic for the colourful coaching demo
   Plain JavaScript only. All data lives in localStorage.
   ========================================================= */

(function () {
  "use strict";

  var D = window.DEMO_DATA;
  var PREFIX = "apex_demo_v1_";
  var VALID_PAGES = ["home", "courses", "admission", "contact", "student", "adminlogin", "admin"];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function esc(val) {
    return String(val == null ? "" : val).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function inr(n) { return "₹" + Number(n || 0).toLocaleString("en-IN"); }
  function today() {
    return new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }
  function uid(prefix) {
    return prefix + String(Date.now()).slice(-6) + Math.floor(Math.random() * 90 + 10);
  }
  function courseName(id) {
    if (!id) return "General Enquiry";
    var c = store.courses.find(function (x) { return x.id === id; });
    return c ? c.name : "Course removed";
  }
  function pillForCategory(cat) {
    var map = { Exam: "pill-violet", Event: "pill-teal", Fee: "pill-amber", Holiday: "pill-rose", General: "pill-blue" };
    return map[cat] || "pill-blue";
  }

  /* ---------- Storage ---------- */
  var store = {};

  function readStore(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      if (raw !== null) return JSON.parse(raw);
    } catch (e) { /* ignore bad data */ }
    return clone(fallback);
  }
  function save(key) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(store[key]));
    } catch (e) {
      toast("Could not save in browser storage. Try a smaller logo.", "error");
    }
  }
  function loadAll() {
    store.settings = Object.assign({}, clone(D.settings), readStore("settings", D.settings));
    store.courses = readStore("courses", D.courses);
    store.batches = readStore("batches", D.batches || []);
    store.teachers = readStore("teachers", D.teachers || []);
    store.tests = readStore("tests", D.tests || []);
    store.materials = readStore("materials", D.materials || []);
    store.timetable = readStore("timetable", D.timetable || []);
    store.students = readStore("students", D.students);
    store.accounts = readStore("accounts", D.accounts);
    store.payments = readStore("payments", D.payments);
    store.monthlyCollection = readStore("monthlyCollection", D.monthlyCollection);
    store.notes = readStore("notes", D.notes);
    store.notices = readStore("notices", D.notices);
    store.admissions = readStore("admissions", D.admissions);
    store.mcqBest = readStore("mcqBest", 0);
    store.session = readStore("session", null);
    store.adminSession = readStore("adminSession", false);
  }
  function resetAll() {
    if (!window.confirm("Reset Demo?\n\nThis will restore the original coaching name, colors, accounts and all dummy data. Your changes will be removed.")) return;
    Object.keys(store).forEach(function (key) {
      try { localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
    });
    loadAll();
    applyBrand();
    syncAuthButtons();
    renderAll();
    closeModal("customizeModal");
    closeMenu();
    navigate("home");
    toast("Demo reset to default data.", "success");
  }

  /* ---------- Theme & branding ---------- */
  function hexToRgb(hex) {
    var h = String(hex || "#2563eb").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) h = "2563eb";
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  function mix(hex, target, amount) {
    var c = hexToRgb(hex);
    var r = Math.round(c.r + (target[0] - c.r) * amount);
    var g = Math.round(c.g + (target[1] - c.g) * amount);
    var b = Math.round(c.b + (target[2] - c.b) * amount);
    return "#" + [r, g, b].map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  }
  function applyTheme() {
    var color = /^#[0-9a-f]{6}$/i.test(store.settings.themeColor) ? store.settings.themeColor : D.settings.themeColor;
    var rgb = hexToRgb(color);
    var root = document.documentElement.style;
    root.setProperty("--primary", color);
    root.setProperty("--primary-dark", mix(color, [0, 0, 0], 0.18));
    root.setProperty("--primary-darker", mix(color, [0, 0, 0], 0.38));
    root.setProperty("--primary-light", mix(color, [255, 255, 255], 0.84));
    root.setProperty("--primary-tint", mix(color, [255, 255, 255], 0.93));
    root.setProperty("--primary-rgb", rgb.r + ", " + rgb.g + ", " + rgb.b);
    var meta = $("#metaThemeColor");
    if (meta) meta.setAttribute("content", color);
    $$(".swatch").forEach(function (sw) {
      sw.classList.toggle("is-active", sw.dataset.color.toLowerCase() === color.toLowerCase());
    });
  }
  function setLogoElement(el, name, logo) {
    if (logo) {
      el.style.backgroundImage = 'url("' + logo + '")';
      el.textContent = "";
    } else {
      el.style.backgroundImage = "";
      el.textContent = (String(name || "A").trim()[0] || "A").toUpperCase();
    }
  }
  function applyBrand() {
    var s = store.settings;
    var name = s.name || D.settings.name;
    $$('[data-bind="brandName"]').forEach(function (el) { el.textContent = name; });
    $$('[data-bind="brandTagline"]').forEach(function (el) { el.textContent = s.tagline || ""; });
    $$('[data-bind="address"]').forEach(function (el) { el.textContent = s.address || ""; });
    $$('[data-bind="phone"]').forEach(function (el) { el.textContent = s.phone || ""; });
    $$('[data-bind="hours"]').forEach(function (el) { el.textContent = s.hours || ""; });
    $$('[data-bind="logo"]').forEach(function (el) { setLogoElement(el, name, s.logo); });
    var lp = $("#logoPreview");
    if (lp) setLogoElement(lp, name, s.logo);
    document.title = name + " — Coaching Institute Demo";
    applyTheme();
    updateContactLinks();
  }
  function whatsappUrl(message) {
    var num = String(store.settings.whatsapp || D.settings.whatsapp).replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(message);
  }
  function updateContactLinks() {
    var waMsg = "Hello " + store.settings.name + ", I would like to know more about your courses and a free demo class.";
    var wa = whatsappUrl(waMsg);
    ["#contactWhatsApp", "#admWhatsAppBtn"].forEach(function (sel) {
      var el = $(sel); if (el) el.href = wa;
    });
    var tel = "tel:" + String(store.settings.phone || D.settings.phone).replace(/[^\d+]/g, "");
    ["#contactCall", "#admCallBtn"].forEach(function (sel) {
      var el = $(sel); if (el) el.href = tel;
    });
  }

  /* ---------- Toast ---------- */
  function toast(message, type) {
    var wrap = $("#toastWrap");
    var el = document.createElement("div");
    el.className = "toast" + (type ? " is-" + type : "");
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(function () { el.remove(); }, 3400);
  }

  /* ---------- Validation ---------- */
  function setError(id, message) {
    var input = $("#" + id);
    var err = $("#err-" + id);
    if (err) err.textContent = message || "";
    if (input) input.classList.toggle("is-invalid", !!message);
    return !message;
  }
  function clearErrors(form) {
    $$(".field-error", form).forEach(function (el) { el.textContent = ""; });
    $$(".is-invalid", form).forEach(function (el) { el.classList.remove("is-invalid"); });
  }
  function checkName(id, label, min) {
    var v = $("#" + id).value.trim();
    if (v.length < (min || 2)) return setError(id, "Please enter " + label + " (at least " + (min || 2) + " characters).");
    if (/\d/.test(v)) return setError(id, label + " should not contain numbers.");
    return setError(id, "");
  }
  function checkPhone(id) {
    var v = $("#" + id).value.replace(/\D/g, "");
    return setError(id, /^\d{10}$/.test(v) ? "" : "Enter a valid 10-digit mobile number.");
  }
  function checkEmail(id, required) {
    var v = $("#" + id).value.trim();
    if (!v && !required) return setError(id, "");
    return setError(id, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email address.");
  }

  /* ---------- Navigation ---------- */
  function closeMenu() {
    $("#headerMenu").classList.remove("is-open");
    $("#menuOverlay").classList.remove("is-open");
    $("#navToggle").classList.remove("is-open");
    $("#navToggle").setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }
  function showPage(page) {
    if (VALID_PAGES.indexOf(page) === -1) page = "home";
    if (page === "student" && !currentAccount()) {
      openAuthModal("login");
      page = "home";
      toast("Please log in or sign up to open the Student Portal.", "error");
    }
    if (page === "admin" && !store.adminSession) {
      page = "adminlogin";
      toast("Please log in to open the Admin Panel.", "error");
    }
    $$(".page").forEach(function (p) { p.classList.toggle("is-active", p.dataset.view === page); });
    $$(".nav-link").forEach(function (a) { a.classList.toggle("is-active", a.dataset.page === page); });
    closeMenu();
    renderPage(page);
    window.scrollTo(0, 0);
  }
  function navigate(page) {
    if (location.hash !== "#" + page) location.hash = page;
    showPage(page);
  }
  function renderPage(page) {
    if (page === "home") renderHome();
    if (page === "courses") renderCourses();
    if (page === "admission") renderAdmission();
    if (page === "student") renderStudent();
    if (page === "admin") renderAdmin();
  }
  function renderAll() {
    renderHome();
    renderCourses();
    renderAdmission();
    renderStudent();
    renderAdmin();
  }

  /* ---------- Card builders ---------- */
  function courseCardHTML(c, detailed) {
    var badge = c.badge ? '<span class="pill course-badge ' + (c.color ? "" : "pill-blue") + '">' + esc(c.badge) + "</span>" : "";
    var syllabus = (c.syllabus || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    var img = c.image ? '<img class="course-img" src="' + esc(c.image) + '" alt="' + esc(c.name) + '">' : "";
    return '<article class="course-card">' + img +
      '<div class="course-body">' + badge +
      "<h3>" + esc(c.name) + "</h3>" +
      '<p class="course-desc">' + esc(c.description || "Live classes, notes and regular tests.") + "</p>" +
      '<div class="course-meta"><div><span>Class</span><strong>' + esc(c.className) + "</strong></div>" +
      "<div><span>Duration</span><strong>" + esc(c.duration) + "</strong></div></div>" +
      '<p class="course-timing">◷ ' + esc(c.timing) + "</p>" +
      (detailed ? '<p class="syllabus-title">Syllabus &amp; Highlights</p><ul class="syllabus-list">' + syllabus + "</ul>" : "") +
      '<div class="course-fee">' + inr(c.fee) + " <small>/ full course</small></div>" +
      '<div class="course-actions">' +
      '<button class="btn btn-primary btn-sm" type="button" data-apply-course="' + esc(c.id) + '">Apply Now</button>' +
      '<button class="btn btn-outline btn-sm" type="button" data-apply-demo="' + esc(c.id) + '">Free Demo</button>' +
      "</div></div></article>";
  }
  function noticeItemHTML(n) {
    return '<div class="list-item"><strong>' + esc(n.title) + '</strong><p>' + esc(n.body) + "</p>" +
      '<small><span class="pill ' + pillForCategory(n.category) + '">' + esc(n.category || "General") + "</span> · Posted " + esc(n.date) + "</small></div>";
  }

  /* ---------- Home ---------- */
    function batchCard(b) {
    var left = Number(b.seatsLeft || 0);
    var total = Number(b.seatsTotal || 0);
    var pct = total ? Math.max(0, Math.min(100, Math.round(((total - left) / total) * 100))) : 0;
    var seatPill = left <= 5 ? '<span class="pill pill-amber">Only ' + left + ' seats left</span>' : '<span class="pill pill-green">' + left + ' seats left</span>';
    return '<article class="card batch-card">' +
      '<div class="card-top"><div><span class="course-cat">' + esc(b.exam || "Batch") + '</span><h3>' + esc(b.name) + '</h3></div>' + seatPill + '</div>' +
      '<div class="batch-meta">' +
        '<div><span class="meta-label">Class / Exam</span><strong>' + esc(b.exam || "-") + '</strong></div>' +
        '<div><span class="meta-label">Timing</span><strong>' + esc(b.timing || "-") + '</strong></div>' +
        '<div><span class="meta-label">Start Date</span><strong>' + esc(b.startDate || "-") + '</strong></div>' +
        '<div><span class="meta-label">Duration</span><strong>' + esc(b.duration || "-") + '</strong></div>' +
        '<div><span class="meta-label">Fees</span><strong>' + inr(b.fee || 0) + '</strong></div>' +
        '<div><span class="meta-label">Teacher</span><strong>' + esc(b.teacher || "-") + '</strong></div>' +
      '</div>' +
      '<div class="seat-row"><span>Seats filled</span><span>' + (total - left) + '/' + total + '</span></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="card-actions"><button class="btn btn-primary btn-sm" data-goto="admission" type="button">Book Free Demo / Enquire</button></div>' +
    '</article>';
  }
  function teacherCard(t) {
    return '<article class="card teacher-card">' +
      '<img class="teacher-photo" src="' + esc(t.photo || "assets/avatar-1.svg") + '" alt="' + esc(t.name) + '" loading="lazy">' +
      '<div class="teacher-body">' +
        '<span class="pill pill-blue">' + esc(t.subject || "Faculty") + '</span>' +
        '<h3>' + esc(t.name) + '</h3>' +
        '<p class="muted">' + esc(t.qualification || "") + '</p>' +
        '<p class="teacher-exp"><strong>' + esc(t.experience || "") + '</strong> experience</p>' +
        '<p class="small-note">' + esc(t.note || "") + '</p>' +
      '</div></article>';
  }
  function renderHome() {
    $("#homeStats").innerHTML = D.homeStats.map(function (s) {
      return '<div class="stat-mini"><span class="emoji">' + esc(s.emoji) + '</span><strong>' + esc(s.value) + '</strong><span>' + esc(s.label) + "</span></div>";
    }).join("");

    $("#homeFeatures").innerHTML = D.features.map(function (f, i) {
      return '<article class="feature-card" style="--accent:' + esc(f.accent) + ";--accent-bg:" + esc(f.bg) + ";animation-delay:" + (i * 0.04) + 's">' +
        '<div class="feature-icon">' + esc(f.icon) + "</div><h3>" + esc(f.title) + "</h3><p>" + esc(f.text) + "</p></article>";
    }).join("");

    $("#homeToppers").innerHTML = D.toppers.map(function (t, i) {
      return '<article class="topper-card" style="--accent:' + ["#f59e0b", "#7c3aed", "#059669", "#2563eb", "#e11d48", "#0284c7"][i % 6] + '">' +
        '<img class="topper-photo" src="' + esc(t.avatar) + '" alt="' + esc(t.name) + '">' +
        "<div><span class=\"topper-rank\">" + esc(t.rank.replace("Rank ", "#")) + "</span>" +
        "<h3>" + esc(t.name) + '</h3><div class="topper-score">' + esc(t.score) + " | " + esc(t.exam) + "</div>" +
        "<p>\"" + esc(t.quote) + "\"</p></div></article>";
    }).join("");

    $("#homeCourses").innerHTML = store.courses.slice(0, 3).map(function (c) { return courseCardHTML(c, false); }).join("");
    var hb = $("#homeBatchGrid"); if (hb) hb.innerHTML = (store.batches || []).slice(0, 3).map(batchCard).join("");
    var ht = $("#homeTeacherGrid"); if (ht) ht.innerHTML = (store.teachers || []).slice(0, 4).map(teacherCard).join("");

    $("#homeGallery").innerHTML = D.gallery.map(function (g) {
      return '<article class="gallery-card"><img src="' + esc(g.image) + '" alt="' + esc(g.title) + '">' +
        '<div class="gallery-caption"><h3>' + esc(g.title) + "</h3><p>" + esc(g.text) + "</p></div></article>";
    }).join("");

    $("#homeServices").innerHTML = D.serviceGroups.map(function (grp) {
      return '<div class="service-group" style="border-left:4px solid ' + esc(grp.accent) + '">' +
        '<div class="service-group-head"><span>' + esc(grp.icon) + "</span><h3>" + esc(grp.title) + "</h3></div>" +
        '<div class="service-items">' + grp.items.map(function (item) {
          return '<div class="service-item"><span class="tick">&#10003;</span><span>' + esc(item) + "</span></div>";
        }).join("") + "</div></div>";
    }).join("");

    $("#homeSteps").innerHTML = D.steps.map(function (s) {
      return '<div class="step-card"><div class="step-num">' + esc(s.num) + '</div><div class="step-icon">' + esc(s.icon) + '</div><h3>' + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></div>";
    }).join("");

    $("#homeReviews").innerHTML = D.reviews.map(function (r) {
      var init = r.name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("");
      return '<article class="review-card"><div class="review-top"><div class="review-avatar">' + esc(init) + "</div><div><strong>" + esc(r.name) + '</strong><div class="review-role">' + esc(r.role) + "</div></div></div>" +
        '<div class="stars">' + "★★★★★".slice(0, r.rating) + "</div><p>" + esc(r.text) + "</p></article>";
    }).join("");

    $("#homeNotices").innerHTML = store.notices.slice(0, 3).map(noticeItemHTML).join("") || '<div class="empty-state">No notices yet.</div>';
    var nb = $("#homeNoticeBoard"); if (nb) nb.innerHTML = store.notices.slice(0, 4).map(noticeItemHTML).join("") || '<div class="empty-state">No notices yet. New updates will appear here.</div>';

    var faqEl = $("#homeFaq") || $("#faqList"); if (faqEl) faqEl.innerHTML = D.faqs.map(function (f, i) {
      return '<div class="faq-item' + (i === 0 ? " is-open" : "") + '">' +
        '<button class="faq-q" type="button" aria-expanded="' + (i === 0) + '"><span>' + esc(f.q) + '</span><span class="faq-icon">+</span></button>' +
        '<div class="faq-a"><p>' + esc(f.a) + "</p></div></div>";
    }).join("");
  }

function renderCourses() {
    var classes = ["All"];
    store.courses.forEach(function (c) {
      if (classes.indexOf(c.className) === -1) classes.push(c.className);
    });
    if (classes.indexOf(courseFilter) === -1) courseFilter = "All";
    $("#courseFilters").innerHTML = classes.map(function (cls) {
      return '<button class="filter-chip' + (cls === courseFilter ? " is-active" : "") + '" type="button" data-filter="' + esc(cls) + '">' + esc(cls) + "</button>";
    }).join("");
    var list = courseFilter === "All" ? store.courses : store.courses.filter(function (c) { return c.className === courseFilter; });
    $("#coursesGrid").innerHTML = list.length
      ? list.map(function (c) { return courseCardHTML(c, true); }).join("")
      : '<div class="card empty-state">No courses in this category yet.</div>';
    var bg = $("#batchGrid"); if (bg) bg.innerHTML = (store.batches || []).length ? (store.batches || []).map(batchCard).join("") : '<div class="empty-state">No batches added yet.</div>';
    var tg = $("#teacherGrid"); if (tg) tg.innerHTML = (store.teachers || []).length ? (store.teachers || []).map(teacherCard).join("") : '<div class="empty-state">No teachers added yet.</div>';
  }

  /* ---------- Admission & enquiry ---------- */
  var admissionIntent = "admission";
  function populateCourseSelects() {
    var options = '<option value="">Select course</option>' + store.courses.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + " — " + inr(c.fee) + "</option>";
    }).join("");
    var adm = $("#admCourse");
    var prev = adm.value;
    adm.innerHTML = options;
    if (store.courses.some(function (c) { return c.id === prev; })) adm.value = prev;

    var sel = '<option value="">Select</option>' + store.courses.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>";
    }).join("");
    var stu = $("#stuFormCourse");
    var prevStu = stu.value;
    stu.innerHTML = sel;
    if (store.courses.some(function (c) { return c.id === prevStu; })) stu.value = prevStu;

    var sign = $("#signCourse");
    var prevSign = sign.value;
    sign.innerHTML = options;
    if (store.courses.some(function (c) { return c.id === prevSign; })) sign.value = prevSign;
  }
  function setAdmissionIntent(intent, courseId) {
    admissionIntent = intent === "demo" ? "demo" : "admission";
    $("#admissionModePill").textContent = admissionIntent === "demo" ? "Free Demo Class" : "Admission Enquiry";
    $("#admDemoOnly").checked = admissionIntent === "demo";
    $("#admissionSubmitBtn").textContent = admissionIntent === "demo" ? "Book Free Demo Class" : "Submit Application";
    if (courseId) {
      populateCourseSelects();
      $("#admCourse").value = courseId;
    }
  }
  function renderAdmission() { populateCourseSelects(); }
  function handleAdmissionSubmit(e) {
    e.preventDefault();
    clearErrors(e.target);
    var ok = true;
    var firstInvalid = null;
    function track(res, id) { if (!res) { ok = false; if (!firstInvalid) firstInvalid = $("#" + id); } }
    track(checkName("admName", "student name"), "admName");
    var phoneOk = checkPhone("admPhone"); $("#admPhone").value = $("#admPhone").value.replace(/\D/g, "").slice(0, 10);
    track(phoneOk, "admPhone");
    track(checkEmail("admEmail", false), "admEmail");
    track(setError("admClass", $("#admClass").value ? "" : "Please select a class."), "admClass");
    track(setError("admCourse", $("#admCourse").value ? "" : "Please select a course."), "admCourse");
    track(checkName("admGuardian", "guardian name"), "admGuardian");
    track(setError("admConsent", $("#admConsent").checked ? "" : "Please tick the consent box to continue."), "admConsent");
    if (!ok) { if (firstInvalid) firstInvalid.focus(); toast("Please fix the highlighted fields.", "error"); return; }

    var demoOnly = $("#admDemoOnly").checked;
    var entry = {
      id: uid("ADM"),
      date: today(),
      name: $("#admName").value.trim(),
      phone: $("#admPhone").value.replace(/\D/g, ""),
      email: $("#admEmail").value.trim(),
      className: $("#admClass").value,
      courseId: $("#admCourse").value,
      guardian: $("#admGuardian").value.trim(),
      mode: $("#admMode").value,
      timing: $("#admTiming").value,
      school: $("#admSchool").value.trim(),
      demoOnly: demoOnly,
      status: "New"
    };
    store.admissions.unshift(entry);
    save("admissions");

    var box = $("#admissionSuccess");
    box.hidden = false;
    box.innerHTML = "<strong>Thank you, " + esc(entry.name) + "!</strong> Your " +
      (demoOnly ? "free demo class booking" : "admission enquiry") +
      " (ID: " + esc(entry.id) + ") is saved. Open <strong>Admin Demo → Admissions</strong> to see it right away.";
    e.target.reset();
    setAdmissionIntent("admission");
    renderAdmin();
    renderHome();
    toast("Saved! It now appears in Admin Panel → Admissions.", "success");
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function handleEnquirySubmit(e) {
    e.preventDefault();
    clearErrors(e.target);
    var ok = true;
    var firstInvalid = null;
    function track(res, id) { if (!res) { ok = false; if (!firstInvalid) firstInvalid = $("#" + id); } }
    track(checkName("enqName", "your name"), "enqName");
    var phoneOk = checkPhone("enqPhone"); $("#enqPhone").value = $("#enqPhone").value.replace(/\D/g, "").slice(0, 10);
    track(phoneOk, "enqPhone");
    if (!ok) { if (firstInvalid) firstInvalid.focus(); toast("Please fix the highlighted fields.", "error"); return; }

    var entry = {
      id: uid("ADM"), date: today(), name: $("#enqName").value.trim(),
      phone: $("#enqPhone").value.replace(/\D/g, ""), email: "", className: "", courseId: "",
      guardian: "-", mode: "Enquiry", timing: "", school: "", demoOnly: false, status: "New",
      note: $("#enqMessage").value.trim()
    };
    store.admissions.unshift(entry);
    save("admissions");
    var box = $("#enquirySuccess");
    box.hidden = false;
    box.innerHTML = "<strong>Enquiry received!</strong> Our counsellor will contact you on " + esc(entry.phone) + ". It is also saved in the Admin Panel.";
    e.target.reset();
    renderAdmin();
    toast("Enquiry saved in Admin Panel.", "success");
  }

  /* ---------- Student Auth ---------- */
  function currentAccount() {
    if (!store.session) return null;
    return store.accounts.find(function (a) { return a.id === store.session; }) || null;
  }
  function accountStudent(acc) {
    if (!acc) return null;
    return store.students.find(function (s) { return s.id === acc.studentId; }) || null;
  }
  function switchAuthTab(tab) {
    $$("#authTabs .tab").forEach(function (b) { b.classList.toggle("is-active", b.dataset.authTab === tab); });
    $$("[data-auth-content]").forEach(function (p) { p.classList.toggle("is-active", p.dataset.authContent === tab); });
    $("#loginError").hidden = true;
    $("#signupError").hidden = true;
  }
  function openAuthModal(tab) {
    switchAuthTab(tab || "login");
    populateCourseSelects();
    openModal("authModal");
  }
  function syncAuthButtons() {
    var acc = currentAccount();
    var label = acc ? "My Portal" : "Student Login / Sign Up";
    ["#studentAuthBtn", "#footerStudentBtn"].forEach(function (sel) {
      var el = $(sel);
      if (el) el.textContent = label;
    });
  }
  function setSession(account) {
    store.session = account.id;
    save("session");
    syncAuthButtons();
    closeModal("authModal");
    switchTab("studentTabs", "overview");
    navigate("student");
    toast("Welcome, " + account.name + "!", "success");
  }
  function handleLogin(e) {
    e.preventDefault();
    clearErrors(e.target);
    var idRaw = $("#loginId").value.trim();
    var pass = $("#loginPassword").value;
    var ok = true;
    if (!idRaw) { setError("loginId", "Enter your mobile number or email."); ok = false; }
    else setError("loginId", "");
    if (!pass) { setError("loginPassword", "Enter your password."); ok = false; }
    else setError("loginPassword", "");
    if (!ok) return;

    var key = idRaw.replace(/\D/g, "");
    var acc = store.accounts.find(function (a) {
      return (key && a.phone.replace(/\D/g, "") === key) || a.email.toLowerCase() === idRaw.toLowerCase();
    });
    if (!acc || acc.password !== pass) {
      $("#loginError").textContent = "Wrong mobile/email or password. Try the demo credentials shown below, or sign up.";
      $("#loginError").hidden = false;
      return;
    }
    $("#loginError").hidden = true;
    e.target.reset();
    setSession(acc);
  }
  function handleSignup(e) {
    e.preventDefault();
    clearErrors(e.target);
    var ok = true;
    var firstInvalid = null;
    function track(res, id) { if (!res) { ok = false; if (!firstInvalid) firstInvalid = $("#" + id); } }
    track(checkName("signName", "full name"), "signName");
    var phoneOk = checkPhone("signPhone");
    $("#signPhone").value = $("#signPhone").value.replace(/\D/g, "").slice(0, 10);
    track(phoneOk, "signPhone");
    track(checkEmail("signEmail", true), "signEmail");
    track(setError("signPassword", $("#signPassword").value.length >= 6 ? "" : "Password must be at least 6 characters."), "signPassword");
    track(setError("signConfirm", $("#signConfirm").value && $("#signConfirm").value === $("#signPassword").value ? "" : "Passwords do not match."), "signConfirm");
    track(setError("signClass", $("#signClass").value ? "" : "Please select your class."), "signClass");
    track(setError("signCourse", $("#signCourse").value ? "" : "Please select a course."), "signCourse");

    var phone = $("#signPhone").value.replace(/\D/g, "");
    var email = $("#signEmail").value.trim().toLowerCase();
    if (phoneOk && store.accounts.some(function (a) { return a.phone.replace(/\D/g, "") === phone; })) {
      setError("signPhone", "An account with this mobile number already exists. Please log in.");
      ok = false;
    }
    if (ok && store.accounts.some(function (a) { return a.email.toLowerCase() === email; })) {
      setError("signEmail", "An account with this email already exists. Please log in.");
      ok = false;
    }
    if (!ok) { if (firstInvalid) firstInvalid.focus(); toast("Please fix the highlighted fields.", "error"); return; }

    var course = store.courses.find(function (c) { return c.id === $("#signCourse").value; });
    var newId = "STU" + Math.floor(1000 + Math.random() * 9000);
    while (store.students.some(function (s) { return s.id === newId; })) newId = "STU" + Math.floor(1000 + Math.random() * 9000);
    var feeTotal = course ? Number(course.fee) : 0;
    var student = {
      id: newId, name: $("#signName").value.trim(), phone: phone, email: email,
      className: $("#signClass").value, courseId: $("#signCourse").value,
      guardian: $("#signGuardian").value.trim(), feeTotal: feeTotal, feePaid: 0,
      dueDate: "15 Jan 2027", joined: today(), attendance: [], marks: []
    };
    var account = {
      id: uid("ACC"), name: student.name, phone: phone, email: email,
      password: $("#signPassword").value, studentId: newId, className: student.className,
      courseId: student.courseId, guardian: student.guardian, isDemo: false, createdAt: today()
    };
    store.students.unshift(student);
    store.accounts.unshift(account);
    save("students");
    save("accounts");
    e.target.reset();
    renderAll();
    setSession(account);
    toast("Account created! You can now view your Student Portal.", "success");
  }
  function demoLogin() {
    var acc = store.accounts.find(function (a) { return a.isDemo; }) || store.accounts[0];
    if (!acc) { toast("Demo account not found. Please sign up.", "error"); return; }
    setSession(acc);
  }
  function logoutStudent() {
    store.session = null;
    save("session");
    syncAuthButtons();
    renderStudent();
    navigate("home");
    toast("Logged out of Student Portal.", "success");
  }

  /* ---------- Student Panel ---------- */
  var mcq = { questions: [], index: 0, answers: {}, secondsLeft: 120, timerId: null, active: false };
  var courseFilter = "All";
  var noteFilter = "All";

  function demoStudent() {
    var acc = currentAccount();
    return accountStudent(acc) || store.students[0] || clone(D.students[0]);
  }
  function attendanceOf(stu) {
    var recs = stu.attendance || [];
    var present = recs.filter(function (r) { return r.status === "Present"; }).length;
    var pct = recs.length ? Math.round((present / recs.length) * 100) : 0;
    return { pct: pct, present: present, absent: recs.length - present, total: recs.length };
  }
  function visibleNotices(stu) {
    return store.notices.filter(function (n) {
      return !n.target || n.target === "All" || n.target === stu.className;
    });
  }
  function statCard(icon, label, value, sub, accent, bg) {
    return '<article class="card stat-card" style="--accent:' + accent + ";--accent-bg:" + bg + '">' +
      '<div class="stat-top"><div><span class="stat-label">' + esc(label) + '</span><div class="stat-value">' + esc(value) + "</div></div>" +
      '<span class="stat-icon">' + esc(icon) + "</span></div><small>" + esc(sub) + "</small></article>";
  }
  function renderStudent() {
    var acc = currentAccount();
    var stu = demoStudent();
    var att = attendanceOf(stu);
    var marks = stu.marks || [];
    var avg = marks.length ? Math.round(marks.reduce(function (a, m) { return a + (m.score / m.total) * 100; }, 0) / marks.length) : 0;
    var paid = Number(stu.feePaid) || 0;
    var total = Number(stu.feeTotal) || 0;
    var due = Math.max(0, total - paid);
    var notices = visibleNotices(stu);

    $("#studentName").textContent = stu.name;
    $("#studentMeta").textContent = stu.className + " · " + courseName(stu.courseId) + " · " + stu.id;
    $("#studentAccountType").textContent = acc && acc.isDemo ? "Demo Account" : "Registered Account";
    $("#studentAvatar").src = acc && !acc.isDemo ? "assets/avatar-3.svg" : "assets/avatar-1.svg";
    $("#profileLogoutBtn").hidden = !acc;
    $("#studentLogoutBtn").hidden = !acc;

    $("#stuStatCards").innerHTML =
      statCard("📅", "Attendance", att.pct + "%", att.present + " of " + att.total + " classes present", "#2563eb", "#dbeafe") +
      statCard("📈", "Average Marks", avg + "%", "Based on " + marks.length + " tests", "#7c3aed", "#ede9fe") +
      statCard("💳", "Fee Status", due === 0 ? "Paid" : "Pending", due ? "Balance " + inr(due) : "No dues", due ? "#d97706" : "#059669", due ? "#fef3c7" : "#dcfce7") +
      statCard("📢", "Notices", String(notices.length), "Latest updates for you", "#0d9488", "#ccfbf1");

    $("#stuMarksChart").innerHTML = marks.length ? '<div class="bar-chart" style="grid-template-columns:repeat(' + marks.length + ',1fr)">' +
      marks.map(function (m) {
        var pct = Math.round((m.score / m.total) * 100);
        return '<div class="bar-col"><strong>' + pct + "%</strong>" +
          '<div class="bar-fill' + (pct < 75 ? " c-alt" : "") + '" style="height:' + Math.max(8, pct * 1.15) + 'px"></div>' +
          "<span>" + esc(m.subject.slice(0, 8)) + "</span></div>";
      }).join("") + "</div>" : '<div class="empty-state">No test marks yet.</div>';

    $("#stuMarksBody").innerHTML = marks.length ? marks.map(function (m) {
      var pct = Math.round((m.score / m.total) * 100);
      return "<tr><td><strong>" + esc(m.test) + '</strong><span class="cell-sub">' + esc(m.date) + "</span></td>" +
        "<td>" + esc(m.subject) + "</td><td>" + esc(m.score) + " / " + esc(m.total) + "</td>" +
        '<td><span class="badge ' + (pct >= 75 ? "badge-paid" : "badge-pending") + '">' + pct + "%</span></td></tr>";
    }).join("") : '<tr><td colspan="4" class="empty-state">No test marks yet.</td></tr>';

    $("#stuOverviewNotices").innerHTML = notices.length ? notices.slice(0, 2).map(noticeItemHTML).join("") : '<div class="empty-state">No notices yet.</div>';
    $("#stuFeeBox").innerHTML =
      '<div class="fee-numbers"><div><span>Total Course Fee</span><strong>' + inr(total) + "</strong></div>" +
      "<div><span>Amount Paid</span><strong>" + inr(paid) + "</strong></div>" +
      '<div><span>Balance</span><strong style="color:' + (due ? "var(--warning)" : "var(--success)") + '">' + inr(due) + "</strong></div></div>" +
      '<span class="badge ' + (due ? "badge-pending" : "badge-paid") + '">' + (due ? "Payment Pending · Due " + esc(stu.dueDate || "soon") : "Fully Paid") + "</span>";

    $("#stuNoticesList").innerHTML = notices.length ? notices.map(noticeItemHTML).join("") : '<div class="empty-state">No notices yet. Admin can post one.</div>';

    // Notes with filters
    var subjects = ["All"];
    store.notes.forEach(function (n) { if (subjects.indexOf(n.subject) === -1) subjects.push(n.subject); });
    if (subjects.indexOf(noteFilter) === -1) noteFilter = "All";
    $("#noteFilters").innerHTML = subjects.map(function (s) {
      return '<button class="filter-chip' + (s === noteFilter ? " is-active" : "") + '" type="button" data-note-filter="' + esc(s) + '">' + esc(s) + "</button>";
    }).join("");
    var shownNotes = noteFilter === "All" ? store.notes : store.notes.filter(function (n) { return n.subject === noteFilter; });
    $("#stuNotesGrid").innerHTML = shownNotes.length ? shownNotes.map(function (n) {
      return '<div class="note-card"><h3>' + esc(n.title) + "</h3>" +
        "<p>" + esc(n.subject) + " · " + esc(n.className) + " · " + esc(n.size) + " · " + esc(n.date) + "</p>" +
        '<button class="btn btn-outline btn-sm" type="button" data-view-note="' + esc(n.id) + '">Open Note</button></div>';
    }).join("") : '<div class="empty-state">No notes in this subject yet.</div>';
    $("#notesCountPill").textContent = shownNotes.length + " notes";

    $("#stuProfileInfo").innerHTML = [
      ["Student ID", stu.id], ["Full Name", stu.name], ["Class", stu.className],
      ["Course", courseName(stu.courseId)], ["Mobile", stu.phone], ["Email", stu.email || "-"],
      ["Parent / Guardian", stu.guardian || "-"], ["Joined", stu.joined || "-"]
    ].map(function (f) {
      return '<div class="profile-field"><span>' + esc(f[0]) + "</span><strong>" + esc(f[1]) + "</strong></div>";
    }).join("");

    $("#mcqBestScore").textContent = store.mcqBest ? "Your best score so far: " + store.mcqBest + "%" : "Your best score will appear here.";

    // My Progress extras: attendance, timetable, study material, test series
    var attBox = $("#stuAttendanceBox");
    if (attBox) {
      var pct = att.pct;
      attBox.innerHTML = '<div class="attendance-ring" style="--p:' + pct + '"><div class="attendance-ring-inner"><strong>' + pct + '%</strong><span>Attendance</span></div></div>' +
        '<p class="muted" style="margin-top:10px;text-align:center;">' + att.present + ' of ' + att.total + ' classes present. ' + (pct >= 75 ? 'Good attendance, keep it up!' : 'Attendance is low. Please attend regularly.') + '</p>';
    }
    var tt = $("#stuTimetableBody");
    if (tt) {
      var rows = store.timetable || [];
      tt.innerHTML = rows.length ? rows.map(function(r){
        return '<tr><td>' + esc(r.day) + '</td><td>' + esc(r.time) + '</td><td>' + esc(r.subject) + '</td><td>' + esc(r.teacher) + '</td></tr>';
      }).join('') : '<tr><td colspan="4" class="muted">No timetable added yet.</td></tr>';
    }
    var mg = $("#materialsGrid");
    if (mg) {
      var mats = store.materials || [];
      mg.innerHTML = mats.length ? mats.map(function(m){
        var icon = (m.type||'').toLowerCase().indexOf('video')>-1 ? '🎥' : ((m.type||'').toLowerCase().indexOf('paper')>-1 ? '📄' : '📘');
        return '<article class="note-card material-card"><div class="note-icon">' + icon + '</div><div class="note-body">' +
          '<div class="note-top"><strong>' + esc(m.title) + '</strong><span class="pill">' + esc(m.type||'') + '</span></div>' +
          '<p class="muted">' + esc(m.subject||'') + ' · ' + esc(m.className||'') + '</p>' +
          '<div class="note-meta"><span>' + esc(m.file||'Demo file') + '</span><button class="btn btn-outline btn-sm" type="button" data-demo-download="' + esc(m.title) + '">View / Download</button></div>' +
        '</div></article>';
      }).join('') : '<div class="empty-state">No study material yet.</div>';
    }
    var ts = $("#testSeriesBody");
    if (ts) {
      var tests = store.tests || [];
      ts.innerHTML = tests.length ? tests.map(function(t){
        var live = (t.status||'').toLowerCase() === 'live';
        return '<tr><td><strong>' + esc(t.title) + '</strong></td><td>' + esc(t.className||'') + '</td><td>' + esc(String(t.questions||'')) + '</td><td>' + esc(t.duration||'') + '</td>' +
          '<td><span class="pill ' + (live ? 'pill-green' : 'pill-amber') + '">' + esc(t.status||'') + '</span></td>' +
          '<td>' + (live ? '<button class="btn btn-primary btn-sm" type="button" data-start-test="1">Start Test</button>' : '<span class="muted">Coming soon</span>') + '</td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted">No tests available.</td></tr>';
    }

    renderReceipt(stu);
  }
  function renderReceipt(stu) {
    var paid = Number(stu.feePaid) || 0;
    var total = Number(stu.feeTotal) || 0;
    var due = Math.max(0, total - paid);
    $("#receiptNo").textContent = "RCPT-" + new Date().getFullYear() + "-" + stu.id.replace(/\D/g, "");
    $("#receiptMeta").innerHTML =
      "<div><span>Student Name</span><strong>" + esc(stu.name) + "</strong></div>" +
      "<div><span>Student ID</span><strong>" + esc(stu.id) + "</strong></div>" +
      "<div><span>Class</span><strong>" + esc(stu.className) + "</strong></div>" +
      "<div><span>Course</span><strong>" + esc(courseName(stu.courseId)) + "</strong></div>" +
      "<div><span>Parent / Guardian</span><strong>" + esc(stu.guardian || "-") + "</strong></div>" +
      "<div><span>Receipt Date</span><strong>" + esc(today()) + "</strong></div>";
    var rows = "<tr><td>Course Fee — " + esc(courseName(stu.courseId)) + "</td><td>" + inr(total) + "</td></tr>" +
      "<tr><td>Amount Received</td><td>" + inr(paid) + "</td></tr>";
    if (due > 0) rows += "<tr><td>Balance Pending (Due: " + esc(stu.dueDate || "soon") + ")</td><td>" + inr(due) + "</td></tr>";
    $("#receiptRows").innerHTML = rows;
    $("#receiptTotal").innerHTML =
      "<div>Total Fee: <strong>" + inr(total) + "</strong></div>" +
      "<div>Amount Paid: <strong>" + inr(paid) + "</strong></div>" +
      '<div class="grand">Grand Total Paid: ' + inr(paid) + "</div>" +
      (due > 0 ? '<div class="balance">Balance Due: ' + inr(due) + "</div>" : '<div style="color:var(--success);font-weight:700">No balance due</div>');

    var myPayments = store.payments.filter(function (p) { return p.studentId === stu.id; });
    $("#stuPaymentHistory").innerHTML = myPayments.length ? myPayments.map(function (p) {
      return '<div class="list-item"><strong>' + inr(p.amount) + ' <span class="badge badge-paid">' + esc(p.mode) + "</span></strong>" +
        "<p>Receipt: " + esc(p.receiptNo) + "</p><small>" + esc(p.date) + "</small></div>";
    }).join("") : '<div class="empty-state">No payments recorded yet.</div>';
  }

  /* ---------- MCQ Test ---------- */
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function formatTime(sec) {
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  }
  function showMcqCard(which) {
    $("#mcqStartCard").hidden = which !== "start";
    $("#mcqQuizCard").hidden = which !== "quiz";
    $("#mcqResultCard").hidden = which !== "result";
  }
  function startMcq() {
    clearInterval(mcq.timerId);
    mcq.questions = shuffle(clone(D.mcqQuestions)).slice(0, 5);
    mcq.index = 0;
    mcq.answers = {};
    mcq.secondsLeft = 120;
    mcq.active = true;
    showMcqCard("quiz");
    renderMcqQuestion();
    mcq.timerId = setInterval(function () {
      mcq.secondsLeft -= 1;
      updateMcqTimer();
      if (mcq.secondsLeft <= 0) finishMcq(true);
    }, 1000);
  }
  function updateMcqTimer() {
    var el = $("#mcqTimer");
    el.textContent = formatTime(Math.max(0, mcq.secondsLeft));
    el.classList.toggle("is-low", mcq.secondsLeft <= 20);
  }
  function renderMcqQuestion() {
    var q = mcq.questions[mcq.index];
    $("#mcqProgress").textContent = "Question " + (mcq.index + 1) + " of " + mcq.questions.length + " · " + q.subject;
    $("#mcqProgressbar").style.width = (((mcq.index + 1) / mcq.questions.length) * 100) + "%";
    $("#mcqQuestionText").textContent = q.question;
    $("#mcqOptions").innerHTML = q.options.map(function (opt, i) {
      return '<label class="option"><input type="radio" name="mcqOpt" value="' + i + '"' +
        (mcq.answers[mcq.index] === i ? " checked" : "") + "><span>" + esc(opt) + "</span></label>";
    }).join("");
    $("#mcqPrevBtn").disabled = mcq.index === 0;
    $("#mcqNextBtn").hidden = mcq.index === mcq.questions.length - 1;
    $("#mcqSubmitBtn").hidden = mcq.index !== mcq.questions.length - 1;
    updateMcqTimer();
  }
  function finishMcq(timedOut) {
    if (!mcq.active) return;
    clearInterval(mcq.timerId);
    mcq.active = false;
    var score = 0;
    mcq.questions.forEach(function (q, i) { if (mcq.answers[i] === q.answer) score++; });
    var pct = Math.round((score / mcq.questions.length) * 100);
    if (pct > Number(store.mcqBest || 0)) { store.mcqBest = pct; save("mcqBest"); }
    var name = demoStudent().name;
    var board = D.leaderboard.concat([{ name: "You (" + name + ")", score: pct, isYou: true }])
      .sort(function (a, b) { return b.score - a.score; });
    var rank = board.findIndex(function (x) { return x.isYou; }) + 1;

    $("#mcqResultHeadline").textContent = timedOut ? "Time's up! Here is your result." : "Test Completed!";
    $("#mcqResultScore").textContent = score + " / " + mcq.questions.length + " (" + pct + "%)";
    $("#mcqResultRank").textContent = "Your rank: #" + rank + " out of " + board.length + " demo participants · Best score: " + store.mcqBest + "%";
    $("#mcqLeaderboard").innerHTML = board.map(function (x, i) {
      return '<div class="lb-row' + (x.isYou ? " is-you" : "") + '"><span class="lb-pos">#' + (i + 1) + "</span>" +
        "<span>" + esc(x.name) + "</span><span>" + x.score + "%</span></div>";
    }).join("");
    $("#mcqReview").innerHTML = mcq.questions.map(function (q, i) {
      var chosen = mcq.answers[i];
      var correct = chosen === q.answer;
      return '<div class="list-item"><strong>' + (i + 1) + ". " + esc(q.question) + "</strong>" +
        '<p><span class="badge ' + (correct ? "badge-paid" : "badge-pending") + '">' + (correct ? "Correct" : "Incorrect") + "</span> · " +
        "Correct answer: <strong>" + esc(q.options[q.answer]) + "</strong>" + (chosen != null && !correct ? " · Your answer: " + esc(q.options[chosen]) : "") + "</p>" +
        "<small>" + esc(q.explanation) + "</small></div>";
    }).join("");
    showMcqCard("result");
    $("#mcqBestScore").textContent = "Your best score so far: " + store.mcqBest + "%";
  }

  /* ---------- Admin Panel ---------- */
  function renderAdmin() {
    var totalPaid = 0, totalDue = 0, pendingCount = 0;
    store.students.forEach(function (s) {
      var p = Number(s.feePaid) || 0, t = Number(s.feeTotal) || 0;
      totalPaid += p;
      if (t - p > 0) { totalDue += (t - p); pendingCount++; }
    });
    var newAdm = store.admissions.filter(function (a) { return a.status === "New"; }).length;

        $("#dashStatCards").innerHTML =
      statCard("👥", "Total Students", String(store.students.length), store.accounts.length + " portal accounts", "#2563eb", "#dbeafe") +
      statCard("₹", "Fees Collected", inr(totalPaid), "Paid across all students", "#059669", "#dcfce7") +
      statCard("⏳", "Pending Dues", inr(totalDue), pendingCount + " student" + (pendingCount === 1 ? "" : "s") + " pending", "#d97706", "#fef3c7") +
      statCard("📩", "Enquiries / Admissions", String(store.admissions.length), newAdm + " new to follow up", "#7c3aed", "#ede9fe");

    var maxCol = Math.max.apply(null, store.monthlyCollection.map(function (m) { return m.amount; }).concat([1]));
    $("#dashFeeChart").innerHTML = '<div class="bar-chart bar-chart-lg" style="grid-template-columns:repeat(' + store.monthlyCollection.length + ',1fr)">' +
      store.monthlyCollection.map(function (m) {
        return '<div class="bar-col"><strong>' + (m.amount / 1000).toFixed(0) + "k</strong>" +
          '<div class="bar-fill" style="height:' + Math.max(12, (m.amount / maxCol) * 130) + 'px"></div><span>' + esc(m.month) + "</span></div>";
      }).join("") + "</div>";

    var courseCounts = store.courses.map(function (c) {
      return { name: c.name, count: store.students.filter(function (s) { return s.courseId === c.id; }).length };
    }).sort(function (a, b) { return b.count - a.count; });
    var maxCount = Math.max.apply(null, courseCounts.map(function (c) { return c.count; }).concat([1]));
    $("#dashCourseChart").innerHTML = courseCounts.length ? courseCounts.map(function (c) {
      return '<div><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:650;margin-bottom:4px">' +
        "<span>" + esc(c.name) + "</span><span>" + c.count + "</span></div>" +
        '<div class="progress"><div class="progress-bar" style="width:' + (c.count / maxCount) * 100 + '%"></div></div></div>';
    }).join("") : '<div class="empty-state">No courses yet.</div>';

    var pending = store.students.filter(function (s) {
      return (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0) > 0;
    });
    $("#dashPendingBody").innerHTML = pending.length ? pending.map(function (s) {
      var due = (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0);
      return "<tr><td><strong>" + esc(s.name) + '</strong><span class="cell-sub">' + esc(s.id) + "</span></td>" +
        "<td><span class='badge badge-pending'>" + inr(due) + "</span></td><td>" + esc(s.dueDate || "soon") + "</td>" +
        '<td><div class="row-actions"><button class="action-btn pay" type="button" data-stu-pay="' + esc(s.id) + '">Record Payment</button>' +
        '<button class="action-btn whatsapp" type="button" data-stu-remind="' + esc(s.id) + '">Remind</button></div></td></tr>';
    }).join("") : '<tr><td colspan="4" class="empty-state">All fees are paid. Great job!</td></tr>';

    $("#dashRecentAdmissions").innerHTML = store.admissions.length ? store.admissions.slice(0, 4).map(function (a) {
      return '<div class="list-item"><strong>' + esc(a.name) + ' <span class="badge badge-new">' + (a.demoOnly ? "Demo" : (a.mode === "Enquiry" ? "Enquiry" : "Admission")) + "</span></strong>" +
        "<p>" + esc(a.className || "—") + " · " + esc(courseName(a.courseId)) + "</p><small>" + esc(a.date) + " · " + esc(a.phone) + "</small></div>";
    }).join("") : '<div class="empty-state">No admission entries yet.</div>';

    $("#admissionCountPill").textContent = store.admissions.length + " entries";
    $("#adminNoticeCountPill").textContent = store.notices.length + " notices";
    renderAdminStudents();
    renderAdminCourses();
    renderAdminBatches();
    renderAdminTeachers();
    renderAdminTests();
    renderAdminAdmissions();
    $("#adminNoticesList").innerHTML = store.notices.length ? store.notices.map(function (n) {
      return '<div class="list-item"><strong>' + esc(n.title) + ' <span class="pill ' + pillForCategory(n.category) + '">' + esc(n.category || "General") + "</span></strong>" +
        "<p>" + esc(n.body) + "</p><small>" + esc(n.date) + " · For " + esc(n.target || "All") +
        ' · <button class="text-link" type="button" data-notice-del="' + esc(n.id) + '">Delete</button></small></div>';
    }).join("") : '<div class="empty-state">No notices posted yet.</div>';
    renderReports();
  }
  function renderAdminStudents() {
    var q = ($("#studentSearch").value || "").trim().toLowerCase();
    var feeFilter = $("#studentFeeFilter").value;
    var list = store.students.filter(function (s) {
      var due = (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0);
      var match = !q || [s.name, s.className, s.phone, courseName(s.courseId)].join(" ").toLowerCase().indexOf(q) !== -1;
      var feeMatch = feeFilter === "All" || (feeFilter === "Paid" && due <= 0) || (feeFilter === "Pending" && due > 0);
      return match && feeMatch;
    });
    $("#adminStudentsBody").innerHTML = list.length ? list.map(function (s) {
      var att = attendanceOf(s);
      var due = Math.max(0, (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0));
      var acc = store.accounts.find(function (a) { return a.studentId === s.id; });
      return "<tr><td><strong>" + esc(s.name) + '</strong><span class="cell-sub">' + esc(s.id) + " · " + esc(s.phone) + (acc ? " · Portal active" : "") + "</span></td>" +
        "<td>" + esc(s.className) + "</td><td>" + esc(courseName(s.courseId)) + "</td>" +
        "<td>" + att.pct + "% (" + att.present + "/" + att.total + ")</td>" +
        '<td><span class="badge ' + (due ? "badge-pending" : "badge-paid") + '">' + (due ? "Due " + inr(due) : "Paid") + "</span></td>" +
        '<td><div class="row-actions">' +
        '<button class="action-btn" type="button" data-stu-view="' + esc(s.id) + '">View</button>' +
        '<button class="action-btn" type="button" data-stu-edit="' + esc(s.id) + '">Edit</button>' +
        (due ? '<button class="action-btn pay" type="button" data-stu-pay="' + esc(s.id) + '">Pay</button>' +
          '<button class="action-btn whatsapp" type="button" data-stu-remind="' + esc(s.id) + '">Remind</button>' : "") +
        '<button class="action-btn danger" type="button" data-stu-del="' + esc(s.id) + '">Delete</button>' +
        "</div></td></tr>";
    }).join("") : '<tr><td colspan="6" class="empty-state">No matching students found.</td></tr>';
  }
  function renderAdminCourses() {
    $("#adminCoursesBody").innerHTML = store.courses.length ? store.courses.map(function (c) {
      return "<tr><td><strong>" + esc(c.name) + '</strong><span class="cell-sub">' + (c.badge ? esc(c.badge) : "Standard batch") + "</span></td>" +
        "<td>" + esc(c.className) + "</td><td>" + inr(c.fee) + "</td><td>" + esc(c.duration) + "</td><td>" + esc(c.timing) + "</td>" +
        '<td><div class="row-actions"><button class="action-btn" type="button" data-course-edit="' + esc(c.id) + '">Edit</button>' +
        '<button class="action-btn danger" type="button" data-course-del="' + esc(c.id) + '">Delete</button></div></td></tr>';
    }).join("") : '<tr><td colspan="6" class="empty-state">No courses yet. Add one to get started.</td></tr>';
  }
  function renderAdminBatches() {
    var body = $("#adminBatchesBody"); if (!body) return;
    body.innerHTML = (store.batches||[]).length ? store.batches.map(function(b){
      return '<tr><td><strong>' + esc(b.name) + '</strong></td><td>' + esc(b.exam||'') + '</td><td>' + esc(b.timing||'') + '</td><td>' + esc(b.startDate||'') + '</td><td>' + inr(b.fee||0) + '</td><td>' + esc(String(b.seatsLeft)) + '/' + esc(String(b.seatsTotal)) + '</td>' +
        '<td><div class="row-actions"><button class="action-btn" type="button" data-batch-edit="' + esc(b.id) + '">Edit</button>' +
        '<button class="action-btn danger" type="button" data-batch-del="' + esc(b.id) + '">Delete</button></div></td></tr>';
    }).join('') : '<tr><td colspan="7" class="empty-state">No batches yet.</td></tr>';
  }
  function renderAdminTeachers() {
    var body = $("#adminTeachersBody"); if (!body) return;
    body.innerHTML = (store.teachers||[]).length ? store.teachers.map(function(t){
      return '<tr><td><img src="' + esc(t.photo||'assets/avatar-1.svg') + '" alt="" style="width:40px;height:40px;border-radius:10px;object-fit:cover"></td><td><strong>' + esc(t.name) + '</strong></td><td>' + esc(t.subject||'') + '</td><td>' + esc(t.qualification||'') + '</td><td>' + esc(t.experience||'') + '</td>' +
        '<td><div class="row-actions"><button class="action-btn" type="button" data-teacher-edit="' + esc(t.id) + '">Edit</button>' +
        '<button class="action-btn danger" type="button" data-teacher-del="' + esc(t.id) + '">Delete</button></div></td></tr>';
    }).join('') : '<tr><td colspan="6" class="empty-state">No teachers yet.</td></tr>';
  }
  function renderAdminTests() {
    var body = $("#adminTestsBody"); if (!body) return;
    body.innerHTML = (store.tests||[]).length ? store.tests.map(function(t){
      var live = (t.status||'').toLowerCase()==='live';
      return '<tr><td><strong>' + esc(t.title) + '</strong></td><td>' + esc(t.className||'') + '</td><td>' + esc(String(t.questions||'')) + '</td><td>' + esc(t.duration||'') + '</td><td><span class="pill ' + (live?'pill-green':'pill-amber') + '">' + esc(t.status||'') + '</span></td>' +
        '<td><div class="row-actions"><button class="action-btn" type="button" data-test-edit="' + esc(t.id) + '">Edit</button>' +
        '<button class="action-btn danger" type="button" data-test-del="' + esc(t.id) + '">Delete</button></div></td></tr>';
    }).join('') : '<tr><td colspan="6" class="empty-state">No tests yet.</td></tr>';
  }
  function renderAdminAdmissions() {
    var q = ($("#admissionSearch").value || "").trim().toLowerCase();
    var statusFilter = $("#admissionStatusFilter").value;
    var list = store.admissions.filter(function (a) {
      var match = !q || [a.name, a.phone, courseName(a.courseId)].join(" ").toLowerCase().indexOf(q) !== -1;
      return match && (statusFilter === "All" || a.status === statusFilter);
    });
    var statuses = ["New", "Contacted", "Converted"];
    $("#adminAdmissionsBody").innerHTML = list.length ? list.map(function (a) {
      return "<tr><td>" + esc(a.date) + "</td><td><strong>" + esc(a.name) + '</strong><span class="cell-sub">' + esc(a.className || "—") + "</span></td>" +
        "<td>" + esc(a.phone) + '<span class="cell-sub">' + esc(a.email || "No email") + "</span></td>" +
        "<td>" + esc(courseName(a.courseId)) + '<span class="cell-sub">' + (a.demoOnly ? "Free Demo Class" : (a.mode === "Enquiry" ? "Quick Enquiry" : "Admission Enquiry")) + (a.timing ? " · " + esc(a.timing) : "") + "</span></td>" +
        '<td><select class="status-select" data-adm-status="' + esc(a.id) + '" aria-label="Status for ' + esc(a.name) + '">' +
        statuses.map(function (st) { return '<option value="' + st + '"' + (a.status === st ? " selected" : "") + ">" + st + "</option>"; }).join("") + "</select></td>" +
        '<td><div class="row-actions">' +
        (a.note ? '<button class="action-btn" type="button" data-adm-view="' + esc(a.id) + '">Note</button>' : "") +
        '<button class="action-btn danger" type="button" data-adm-del="' + esc(a.id) + '">Delete</button></div></td></tr>';
    }).join("") : '<tr><td colspan="6" class="empty-state">No admission form entries yet.</td></tr>';
  }
  function renderReports() {
    $("#reportDate").textContent = today();
    $("#adminPaymentsBody").innerHTML = store.payments.length ? store.payments.map(function (p) {
      return "<tr><td>" + esc(p.date) + "</td><td><strong>" + esc(p.studentName) + '</strong><span class="cell-sub">' + esc(p.studentId) + "</span></td>" +
        "<td>" + inr(p.amount) + "</td><td>" + esc(p.mode) + "</td><td>" + esc(p.receiptNo) + "</td></tr>";
    }).join("") : '<tr><td colspan="5" class="empty-state">No payments recorded yet.</td></tr>';

    var totalFee = store.students.reduce(function (a, s) { return a + (Number(s.feeTotal) || 0); }, 0);
    var totalPaid = store.payments.reduce(function (a, p) { return a + (Number(p.amount) || 0); }, 0);
    $("#reportSummary").innerHTML = [
      ["Institute", store.settings.name], ["Report Date", today()],
      ["Total Students", String(store.students.length)], ["Active Courses", String(store.courses.length)],
      ["Portal Accounts", String(store.accounts.length)], ["Admission Enquiries", String(store.admissions.length)],
      ["Total Course Value", inr(totalFee)], ["Recorded Payments", inr(totalPaid)]
    ].map(function (r) {
      return "<div><span style='color:var(--muted);font-size:11.5px'>" + esc(r[0]) + "</span><br><strong>" + esc(r[1]) + "</strong></div>";
    }).join("");
  }

  /* ---------- Payments & WhatsApp ---------- */
  function openPaymentModal(id) {
    var s = store.students.find(function (x) { return x.id === id; });
    if (!s) return;
    clearErrors($("#paymentForm"));
    var due = Math.max(0, (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0));
    $("#payStudentId").value = s.id;
    $("#payStudentInfo").textContent = s.name + " (" + s.id + ") · Pending: " + inr(due) + " · Due date: " + (s.dueDate || "soon");
    $("#payAmount").value = due || "";
    $("#payMode").value = "UPI";
    openModal("paymentModal");
  }
  function handlePaymentForm(e) {
    e.preventDefault();
    clearErrors(e.target);
    var s = store.students.find(function (x) { return x.id === $("#payStudentId").value; });
    var amount = Number($("#payAmount").value);
    if (!setError("payAmount", amount > 0 ? "" : "Enter an amount greater than 0.")) return;
    if (!s) return;
    var due = Math.max(0, (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0));
    if (amount > due) { setError("payAmount", "Amount is more than the pending " + inr(due) + "."); return; }
    s.feePaid = (Number(s.feePaid) || 0) + amount;
    if (s.feePaid >= s.feeTotal) { s.feePaid = s.feeTotal; s.dueDate = "Paid in full"; }
    store.payments.unshift({
      id: uid("PAY"), date: today(), studentId: s.id, studentName: s.name,
      amount: amount, mode: $("#payMode").value, receiptNo: "RCPT-" + new Date().getFullYear() + "-" + uid("").slice(-5)
    });
    var month = new Date().toLocaleDateString("en-IN", { month: "short" });
    var m = store.monthlyCollection.find(function (x) { return x.month === month; });
    if (m) m.amount += amount; else store.monthlyCollection.push({ month: month, amount: amount });
    save("students"); save("payments"); save("monthlyCollection");
    closeModal("paymentModal");
    renderAdmin(); renderStudent();
    toast("Payment of " + inr(amount) + " recorded.", "success");
  }
  function remindStudent(id) {
    var s = store.students.find(function (x) { return x.id === id; });
    if (!s) return;
    var due = Math.max(0, (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0));
    if (due <= 0) { toast("Fees are already paid for " + s.name + "."); return; }
    var msg = "Hello " + (s.guardian || s.name) + ", this is a friendly fee reminder from " + store.settings.name +
      ".\nStudent: " + s.name + " (" + s.id + ", " + s.className + ")\nPending fee: " + inr(due) +
      "\nDue date: " + (s.dueDate || "soon") + "\n\nPlease clear the due amount at your earliest convenience. Thank you!";
    window.open(whatsappUrl(msg), "_blank", "noopener,noreferrer");
    toast("WhatsApp opened with a ready fee reminder.", "success");
  }
  function remindAll() {
    var pending = store.students.filter(function (s) {
      return (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0) > 0;
    });
    if (!pending.length) { toast("No pending fees right now."); return; }
    var lines = pending.map(function (s) {
      return "• " + s.name + " (" + s.className + "): " + inr((Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0)) + " (Due " + (s.dueDate || "soon") + ")";
    });
    var msg = "Hello, this is a fee reminder from " + store.settings.name + ".\n\nPending fees:\n" + lines.join("\n") + "\n\nThank you!";
    window.open(whatsappUrl(msg), "_blank", "noopener,noreferrer");
  }
  function exportData() {
    var payload = {};
    Object.keys(store).forEach(function (k) { payload[k] = store[k]; });
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "coaching-demo-data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("Demo data exported as JSON.", "success");
  }

  /* ---------- Modals ---------- */
  function openModal(id) {
    var el = $("#" + id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";
    var focusable = $("input:not([type=hidden]), textarea, button", el);
    if (focusable) focusable.focus();
  }
  function closeModal(id) {
    var el = $("#" + id);
    if (!el) return;
    el.hidden = true;
    if ($$(".modal-backdrop:not([hidden])").length === 0) document.body.style.overflow = "";
    document.body.classList.remove("print-note");
  }
  function openCustomize() {
    var s = store.settings;
    $("#setName").value = s.name || "";
    $("#setTagline").value = s.tagline || "";
    $("#setHours").value = s.hours || "";
    $("#setColor").value = /^#[0-9a-f]{6}$/i.test(s.themeColor) ? s.themeColor : D.settings.themeColor;
    $("#setPhone").value = s.phone || "";
    $("#setWhatsapp").value = s.whatsapp || "";
    $("#setAddress").value = s.address || "";
    $("#colorSwatches").innerHTML = D.themePresets.map(function (c) {
      return '<button class="swatch" type="button" data-color="' + c + '" style="background:' + c + '" aria-label="Use color ' + c + '"></button>';
    }).join("");
    applyTheme();
    openModal("customizeModal");
  }
  function readSettingInputs() {
    store.settings.name = $("#setName").value.trim() || D.settings.name;
    store.settings.tagline = $("#setTagline").value.trim();
    store.settings.themeColor = $("#setColor").value;
    store.settings.phone = $("#setPhone").value.trim();
    store.settings.whatsapp = $("#setWhatsapp").value.trim();
    store.settings.address = $("#setAddress").value.trim();
    store.settings.hours = $("#setHours").value.trim() || D.settings.hours;
    save("settings");
    applyBrand();
  }
  function handleLogoUpload(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast("Please choose an image file.", "error"); return; }
    if (file.size > 1024 * 1024) { toast("Please choose an image smaller than 1 MB.", "error"); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 160;
        var canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext("2d");
        var side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        store.settings.logo = canvas.toDataURL("image/png");
        save("settings");
        applyBrand();
        toast("Logo updated across the website.", "success");
      };
      img.onerror = function () { toast("Could not read this image.", "error"); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- Student modal ---------- */
  function openStudentModal(id) {
    clearErrors($("#studentForm"));
    var s = id ? store.students.find(function (x) { return x.id === id; }) : null;
    $("#studentModalTitle").textContent = s ? "Edit Student" : "Add Student";
    $("#stuEditId").value = s ? s.id : "";
    $("#stuFormName").value = s ? s.name : "";
    $("#stuFormPhone").value = s ? s.phone : "";
    $("#stuFormClass").value = s ? s.className : "";
    $("#stuFormCourse").value = s ? s.courseId : "";
    $("#stuFormTotal").value = s ? s.feeTotal : "";
    $("#stuFormPaid").value = s ? s.feePaid : "";
    $("#stuFormGuardian").value = s ? (s.guardian || "") : "";
    $("#stuFormDue").value = s ? (s.dueDate || "") : "";
    var attSel = $("#stuFormAttendance"); if (attSel) attSel.value = "";
    var info = $("#stuFormAttInfo"); if (info) { var a = s ? attendanceOf(s) : null; info.textContent = a ? ("Attendance: " + a.pct + "% (" + a.present + "/" + a.total + ")") : "Use this form to manage fees and attendance (demo)."; }
    populateCourseSelects();
    $("#stuFormCourse").value = s ? s.courseId : "";
    openModal("studentModal");
  }
  function handleStudentForm(e) {
    e.preventDefault();
    clearErrors(e.target);
    var ok = true;
    function track(res) { if (!res) ok = false; }
    track(checkName("stuFormName", "student name"));
    track(checkPhone("stuFormPhone"));
    track(setError("stuFormClass", $("#stuFormClass").value ? "" : "Please select a class."));
    track(setError("stuFormCourse", $("#stuFormCourse").value ? "" : "Please select a course."));
    var total = Number($("#stuFormTotal").value);
    var paid = Number($("#stuFormPaid").value);
    track(setError("stuFormTotal", $("#stuFormTotal").value !== "" && total >= 0 ? "" : "Enter a valid total fee."));
    track(setError("stuFormPaid", $("#stuFormPaid").value !== "" && paid >= 0 ? "" : "Enter a valid paid amount."));
    if (ok && paid > total) { setError("stuFormPaid", "Paid fee cannot be more than total fee."); ok = false; }
    if (!ok) { toast("Please fix the highlighted fields.", "error"); return; }

    var data = {
      name: $("#stuFormName").value.trim(),
      phone: $("#stuFormPhone").value.replace(/\D/g, ""),
      className: $("#stuFormClass").value,
      courseId: $("#stuFormCourse").value,
      feeTotal: total,
      feePaid: paid,
      guardian: $("#stuFormGuardian").value.trim(),
      dueDate: $("#stuFormDue").value.trim() || (paid >= total ? "Paid in full" : "15 Jan 2027")
    };
    var editId = $("#stuEditId").value;
    var attMark = $("#stuFormAttendance") ? $("#stuFormAttendance").value : "";
    if (editId) {
      var existing = store.students.find(function (x) { return x.id === editId; });
      if (existing) {
        Object.assign(existing, data);
        if (attMark) {
          existing.attendance = existing.attendance || [];
          var d = today();
          var rec = existing.attendance.find(function (r) { return r.date === d; });
          if (rec) rec.status = attMark; else existing.attendance.push({ date: d, status: attMark });
        }
      }
      toast("Student updated.", "success");
    } else {
      var newId = "STU" + Math.floor(1000 + Math.random() * 9000);
      while (store.students.some(function (x) { return x.id === newId; })) newId = "STU" + Math.floor(1000 + Math.random() * 9000);
      var att = [];
      if (attMark) att.push({ date: today(), status: attMark });
      store.students.unshift(Object.assign({
        id: newId, email: "", joined: today(), attendance: att, marks: []
      }, data));
      toast("Student added.", "success");
    }
    save("students");
    closeModal("studentModal");
    renderAdmin();
    renderStudent();
  }

  /* ---------- Course modal ---------- */
  function openCourseModal(id) {
    clearErrors($("#courseForm"));
    var c = id ? store.courses.find(function (x) { return x.id === id; }) : null;
    $("#courseModalTitle").textContent = c ? "Edit Course" : "Add Course";
    $("#courseEditId").value = c ? c.id : "";
    $("#courseFormName").value = c ? c.name : "";
    $("#courseFormClass").value = c ? c.className : "";
    $("#courseFormFee").value = c ? c.fee : "";
    $("#courseFormDuration").value = c ? c.duration : "";
    $("#courseFormTiming").value = c ? c.timing : "";
    $("#courseFormSyllabus").value = c ? (c.syllabus || []).join("\n") : "";
    $("#courseFormDesc").value = c ? (c.description || "") : "";
    $("#courseFormBadge").value = c ? (c.badge || "") : "";
    openModal("courseModal");
  }
  function handleCourseForm(e) {
    e.preventDefault();
    clearErrors(e.target);
    var ok = true;
    function track(res) { if (!res) ok = false; }
    track(setError("courseFormName", $("#courseFormName").value.trim().length >= 3 ? "" : "Enter a course name (at least 3 characters)."));
    track(setError("courseFormClass", $("#courseFormClass").value.trim() ? "" : "Enter the class or level."));
    track(setError("courseFormFee", $("#courseFormFee").value !== "" && Number($("#courseFormFee").value) >= 0 ? "" : "Enter a valid fee."));
    track(setError("courseFormDuration", $("#courseFormDuration").value.trim() ? "" : "Enter the duration."));
    track(setError("courseFormTiming", $("#courseFormTiming").value.trim() ? "" : "Enter the batch timing."));
    var syllabus = $("#courseFormSyllabus").value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    track(setError("courseFormSyllabus", syllabus.length ? "" : "Add at least one syllabus topic."));
    if (!ok) { toast("Please fix the highlighted fields.", "error"); return; }

    var data = {
      name: $("#courseFormName").value.trim(),
      className: $("#courseFormClass").value.trim(),
      fee: Number($("#courseFormFee").value),
      duration: $("#courseFormDuration").value.trim(),
      timing: $("#courseFormTiming").value.trim(),
      syllabus: syllabus,
      description: $("#courseFormDesc").value.trim(),
      badge: $("#courseFormBadge").value.trim(),
      image: "assets/classroom.svg"
    };
    var editId = $("#courseEditId").value;
    if (editId) {
      var existing = store.courses.find(function (x) { return x.id === editId; });
      if (existing) Object.assign(existing, data);
      toast("Course updated.", "success");
    } else {
      data.id = uid("C");
      store.courses.unshift(data);
      toast("Course added.", "success");
    }
    save("courses");
    closeModal("courseModal");
    renderAll();
  }

  /* ---------- Notice form ---------- */
  function handleNoticeForm(e) {
    e.preventDefault();
    clearErrors(e.target);
    var title = $("#noticeTitle").value.trim();
    var body = $("#noticeBody").value.trim();
    var ok = true;
    if (title.length < 3) { setError("noticeTitle", "Enter a title (at least 3 characters)."); ok = false; }
    else setError("noticeTitle", "");
    if (body.length < 5) { setError("noticeBody", "Write a notice (at least 5 characters)."); ok = false; }
    else setError("noticeBody", "");
    if (!ok) return;
    store.notices.unshift({
      id: uid("NOT"), title: title, body: body, date: today(),
      category: $("#noticeCategory").value, target: $("#noticeTarget").value
    });
    save("notices");
    e.target.reset();
    renderStudent();
    renderAdmin();
    renderHome();
    toast("Notice posted! It is now visible on Home and in the Student Panel.", "success");
  }

  /* ---------- Tabs ---------- */
  function switchTab(panelId, name) {
    var root = $("#" + panelId);
    $$(".tab", root).forEach(function (b) { b.classList.toggle("is-active", b.dataset.tab === name); });
    $$("[data-tab-content]", root).forEach(function (p) { p.classList.toggle("is-active", p.dataset.tabContent === name); });
  }

  /* ---------- Event wiring ---------- */
  /* ---------- Admin: Batches / Teachers / Tests ---------- */
  function openBatchModal(id) {
    var b = id ? store.batches.find(function(x){return x.id===id;}) : null;
    $("#batchModalTitle").textContent = b ? "Edit Batch" : "Add Batch";
    $("#batchEditId").value = b ? b.id : "";
    $("#batchName").value = b ? b.name : "";
    $("#batchExam").value = b ? b.exam : "";
    $("#batchTiming").value = b ? b.timing : "";
    $("#batchStart").value = b ? b.startDate : "";
    $("#batchDuration").value = b ? b.duration : "";
    $("#batchFee").value = b ? b.fee : "";
    $("#batchTeacher").value = b ? b.teacher : "";
    $("#batchSeatsTotal").value = b ? b.seatsTotal : 30;
    $("#batchSeatsLeft").value = b ? b.seatsLeft : 10;
    clearErrors($("#batchForm"));
    openModal("batchModal");
  }
  function saveBatch(e) {
    e.preventDefault();
    var name = $("#batchName").value.trim();
    var exam = $("#batchExam").value.trim();
    var timing = $("#batchTiming").value.trim();
    var start = $("#batchStart").value.trim();
    var duration = $("#batchDuration").value.trim();
    var fee = Number($("#batchFee").value);
    var total = Number($("#batchSeatsTotal").value);
    var left = Number($("#batchSeatsLeft").value);
    var ok = true;
    if (!name) { setError("batchName","Batch name is required."); ok=false; } else setError("batchName","");
    if (!exam) { setError("batchExam","Class/Exam is required."); ok=false; } else setError("batchExam","");
    if (!timing) { setError("batchTiming","Timing is required."); ok=false; } else setError("batchTiming","");
    if (!start) { setError("batchStart","Start date is required."); ok=false; } else setError("batchStart","");
    if (!duration) { setError("batchDuration","Duration is required."); ok=false; } else setError("batchDuration","");
    if (!(fee >= 0)) { setError("batchFee","Enter a valid fee."); ok=false; } else setError("batchFee","");
    if (!(total > 0)) { setError("batchSeatsTotal","Enter total seats."); ok=false; } else setError("batchSeatsTotal","");
    if (left < 0 || left > total) { setError("batchSeatsLeft","Seats left must be between 0 and total."); ok=false; } else setError("batchSeatsLeft","");
    if (!ok) return;
    var id = $("#batchEditId").value;
    var obj = { id: id || uid("B"), name:name, exam:exam, timing:timing, startDate:start, duration:duration, fee:fee, seatsTotal:total, seatsLeft:left, teacher: $("#batchTeacher").value.trim() || "TBA", status: left <= 5 ? "Filling Fast" : "Open" };
    if (id) { store.batches = store.batches.map(function(x){ return x.id===id? obj : x; }); toast("Batch updated.","success"); }
    else { store.batches.unshift(obj); toast("Batch added.","success"); }
    save("batches"); closeModal("batchModal"); renderHome(); renderCourses(); renderAdminBatches();
  }
  function openTeacherModal(id) {
    var t = id ? store.teachers.find(function(x){return x.id===id;}) : null;
    $("#teacherModalTitle").textContent = t ? "Edit Teacher" : "Add Teacher";
    $("#teacherEditId").value = t ? t.id : "";
    $("#teacherName").value = t ? t.name : "";
    $("#teacherSubject").value = t ? t.subject : "";
    $("#teacherQual").value = t ? t.qualification : "";
    $("#teacherExp").value = t ? t.experience : "";
    $("#teacherNote").value = t ? t.note : "";
    $("#teacherPhoto").value = "";
    clearErrors($("#teacherForm"));
    openModal("teacherModal");
  }
  function saveTeacher(e) {
    e.preventDefault();
    var name = $("#teacherName").value.trim();
    var subject = $("#teacherSubject").value.trim();
    var qual = $("#teacherQual").value.trim();
    var exp = $("#teacherExp").value.trim();
    var ok = true;
    if (!name) { setError("teacherName","Name is required."); ok=false; } else setError("teacherName","");
    if (!subject) { setError("teacherSubject","Subject is required."); ok=false; } else setError("teacherSubject","");
    if (!qual) { setError("teacherQual","Qualification is required."); ok=false; } else setError("teacherQual","");
    if (!exp) { setError("teacherExp","Experience is required."); ok=false; } else setError("teacherExp","");
    if (!ok) return;
    var id = $("#teacherEditId").value;
    var existing = id ? store.teachers.find(function(x){return x.id===id;}) : null;
    var obj = { id: id || uid("T"), name:name, subject:subject, qualification:qual, experience:exp, photo: existing ? existing.photo : "assets/avatar-1.svg", note: $("#teacherNote").value.trim() };
    var file = $("#teacherPhoto").files && $("#teacherPhoto").files[0];
    var finish = function(){
      if (id) { store.teachers = store.teachers.map(function(x){ return x.id===id? obj : x; }); toast("Teacher updated.","success"); }
      else { store.teachers.unshift(obj); toast("Teacher added.","success"); }
      save("teachers"); closeModal("teacherModal"); renderHome(); renderCourses(); renderAdminTeachers();
    };
    if (file) {
      if (file.size > 1024*1024) { toast("Photo is too large (max 1 MB).","error"); return; }
      var reader = new FileReader();
      reader.onload = function(ev){ obj.photo = ev.target.result; finish(); };
      reader.readAsDataURL(file);
    } else { finish(); }
  }
  function openTestModal(id) {
    var t = id ? store.tests.find(function(x){return x.id===id;}) : null;
    $("#testModalTitle").textContent = t ? "Edit Test" : "Add Test";
    $("#testEditId").value = t ? t.id : "";
    $("#testTitle").value = t ? t.title : "";
    $("#testClass").value = t ? t.className : "";
    $("#testStatus").value = t ? t.status : "Live";
    $("#testQuestions").value = t ? t.questions : 5;
    $("#testDuration").value = t ? t.duration : "10 Min";
    clearErrors($("#testForm"));
    openModal("testModal");
  }
  function saveTest(e) {
    e.preventDefault();
    var title = $("#testTitle").value.trim();
    var cls = $("#testClass").value.trim();
    var ok = true;
    if (!title) { setError("testTitle","Test title is required."); ok=false; } else setError("testTitle","");
    if (!cls) { setError("testClass","Class is required."); ok=false; } else setError("testClass","");
    if (!ok) return;
    var id = $("#testEditId").value;
    var obj = { id: id || uid("TEST"), title:title, className:cls, questions:Number($("#testQuestions").value)||5, duration: $("#testDuration").value.trim()||"10 Min", status: $("#testStatus").value || "Live", type:"MCQ" };
    if (id) { store.tests = store.tests.map(function(x){ return x.id===id? obj : x; }); toast("Test updated.","success"); }
    else { store.tests.unshift(obj); toast("Test added.","success"); }
    save("tests"); closeModal("testModal"); renderStudent(); renderAdminTests();
  }

  function bindEvents() {
    window.addEventListener("hashchange", function () {
      showPage(VALID_PAGES.indexOf(location.hash.replace("#", "")) !== -1 ? location.hash.replace("#", "") : "home");
    });

    $("#navToggle").addEventListener("click", function () {
      var open = $("#headerMenu").classList.toggle("is-open");
      $("#menuOverlay").classList.toggle("is-open", open);
      this.classList.toggle("is-open", open);
      this.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
    });
    $("#menuOverlay").addEventListener("click", closeMenu);
    $("#drawerCloseBtn").addEventListener("click", closeMenu);

    document.addEventListener("click", function (e) {
      var start = e.target.closest("[data-start-test]");
      if (start) { e.preventDefault(); switchTab("studentTabs","mcq"); startMcq(); return; }
      var dl = e.target.closest("[data-demo-download]");
      if (dl) { e.preventDefault(); toast("Demo file: " + dl.getAttribute("data-demo-download") + " (sample).", "success"); return; }
      var t = e.target.closest("[data-page], [data-filter], [data-note-filter], [data-apply-course], [data-apply-demo], [data-tab], [data-jump-tab], [data-view-note], [data-stu-view], [data-stu-edit], [data-stu-del], [data-stu-pay], [data-stu-remind], [data-course-edit], [data-course-del], [data-batch-edit], [data-batch-del], [data-teacher-edit], [data-teacher-del], [data-test-edit], [data-test-del], [data-adm-del], [data-adm-view], [data-notice-del], [data-close-modal], [data-color], [data-auth-tab]");
      if (!t) return;

      if (t.dataset.page) { e.preventDefault(); navigate(t.dataset.page); return; }
      if (t.dataset.filter) { courseFilter = t.dataset.filter; renderCourses(); return; }
      if (t.dataset.noteFilter) { noteFilter = t.dataset.noteFilter; renderStudent(); return; }
      if (t.dataset.applyCourse) { setAdmissionIntent("admission", t.dataset.applyCourse); navigate("admission"); return; }
      if (t.dataset.applyDemo) { setAdmissionIntent("demo", t.dataset.applyDemo); navigate("admission"); return; }
      if (t.dataset.authTab) { switchAuthTab(t.dataset.authTab); return; }
      if (t.dataset.tab && t.closest(".tabs") && !t.closest("#authTabs")) { switchTab(t.closest(".tabs").id, t.dataset.tab); return; }
      if (t.dataset.jumpTab) {
        var panel = t.closest(".panel-wrap").querySelector(".tabs");
        switchTab(panel.id, t.dataset.jumpTab);
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (t.dataset.viewNote) {
        var note = store.notes.find(function (n) { return n.id === t.dataset.viewNote; });
        if (note) {
          $("#noteModalTitle").textContent = note.title;
          $("#noteModalMeta").textContent = note.subject + " · " + note.className + " · " + note.size + " · " + note.date;
          $("#noteModalBody").textContent = note.content;
          openModal("noteModal");
        }
        return;
      }
      if (t.dataset.stuView) {
        var sv = store.students.find(function (x) { return x.id === t.dataset.stuView; });
        if (sv) {
          var att = attendanceOf(sv);
          $("#studentViewBody").innerHTML = [
            ["Name", sv.name], ["Student ID", sv.id], ["Class", sv.className],
            ["Course", courseName(sv.courseId)], ["Mobile", sv.phone], ["Email", sv.email || "-"],
            ["Parent / Guardian", sv.guardian || "-"], ["Attendance", att.pct + "% (" + att.present + "/" + att.total + ")"],
            ["Total Fee", inr(sv.feeTotal)], ["Paid", inr(sv.feePaid)],
            ["Balance", inr(Math.max(0, sv.feeTotal - sv.feePaid))], ["Due Date", sv.dueDate || "-"]
          ].map(function (f) {
            return '<div class="profile-field"><span>' + esc(f[0]) + "</span><strong>" + esc(f[1]) + "</strong></div>";
          }).join("");
          openModal("studentViewModal");
        }
        return;
      }
      if (t.dataset.stuEdit) { openStudentModal(t.dataset.stuEdit); return; }
      if (t.dataset.stuPay) { openPaymentModal(t.dataset.stuPay); return; }
      if (t.dataset.stuDel) {
        var sd = store.students.find(function (x) { return x.id === t.dataset.stuDel; });
        if (sd && window.confirm("Delete student " + sd.name + "? Their portal account will also be removed.")) {
          store.students = store.students.filter(function (x) { return x.id !== sd.id; });
          store.accounts = store.accounts.filter(function (x) { return x.studentId !== sd.id; });
          save("students"); save("accounts");
          renderAdmin(); renderStudent(); toast("Student deleted.");
        }
        return;
      }
      if (t.dataset.stuRemind) { remindStudent(t.dataset.stuRemind); return; }
      if (t.dataset.courseEdit) { openCourseModal(t.dataset.courseEdit); return; }
      if (t.dataset.courseDel) {
        var cd = store.courses.find(function (x) { return x.id === t.dataset.courseDel; });
        if (cd && window.confirm("Delete course " + cd.name + "?")) {
          store.courses = store.courses.filter(function (x) { return x.id !== cd.id; });
          save("courses"); renderAll(); toast("Course deleted.");
        }
        return;
      }
      if (t.dataset.batchEdit) { openBatchModal(t.dataset.batchEdit); return; }
      if (t.dataset.batchDel) {
        var bd = store.batches.find(function(x){return x.id===t.dataset.batchDel;});
        if (bd && window.confirm("Delete batch " + bd.name + "?")) { store.batches = store.batches.filter(function(x){return x.id!==bd.id;}); save("batches"); renderHome(); renderCourses(); renderAdminBatches(); toast("Batch deleted.", "success"); }
        return;
      }
      if (t.dataset.teacherEdit) { openTeacherModal(t.dataset.teacherEdit); return; }
      if (t.dataset.teacherDel) {
        var td = store.teachers.find(function(x){return x.id===t.dataset.teacherDel;});
        if (td && window.confirm("Delete teacher " + td.name + "?")) { store.teachers = store.teachers.filter(function(x){return x.id!==td.id;}); save("teachers"); renderHome(); renderCourses(); renderAdminTeachers(); toast("Teacher deleted.", "success"); }
        return;
      }
      if (t.dataset.testEdit) { openTestModal(t.dataset.testEdit); return; }
      if (t.dataset.testDel) {
        var tsd = store.tests.find(function(x){return x.id===t.dataset.testDel;});
        if (tsd && window.confirm("Delete test " + tsd.title + "?")) { store.tests = store.tests.filter(function(x){return x.id!==tsd.id;}); save("tests"); renderStudent(); renderAdminTests(); toast("Test deleted.", "success"); }
        return;
      }
      if (t.dataset.admDel) {
        if (window.confirm("Delete this admission entry?")) {
          store.admissions = store.admissions.filter(function (x) { return x.id !== t.dataset.admDel; });
          save("admissions"); renderAdmin(); renderHome(); toast("Admission entry deleted.");
        }
        return;
      }
      if (t.dataset.admView) {
        var av = store.admissions.find(function (x) { return x.id === t.dataset.admView; });
        if (av) {
          $("#studentViewBody").innerHTML = '<div class="profile-grid">' +
            '<div class="profile-field"><span>Student</span><strong>' + esc(av.name) + "</strong></div>" +
            '<div class="profile-field"><span>Phone</span><strong>' + esc(av.phone) + "</strong></div>" +
            '<div class="profile-field"><span>Class / Course</span><strong>' + esc(av.className || "-") + " · " + esc(courseName(av.courseId)) + "</strong></div>" +
            '<div class="profile-field"><span>Date</span><strong>' + esc(av.date) + "</strong></div></div>" +
            '<div class="note-content" style="margin-top:14px">' + esc(av.note) + "</div>";
          openModal("studentViewModal");
        }
        return;
      }
      if (t.dataset.noticeDel) {
        if (window.confirm("Delete this notice?")) {
          store.notices = store.notices.filter(function (x) { return x.id !== t.dataset.noticeDel; });
          save("notices"); renderStudent(); renderAdmin(); renderHome(); toast("Notice deleted.");
        }
        return;
      }
      if (t.dataset.closeModal) { closeModal(t.dataset.closeModal); return; }
      if (t.dataset.color) { $("#setColor").value = t.dataset.color; readSettingInputs(); return; }
    });

    document.addEventListener("change", function (e) {
      if (e.target.matches("[data-adm-status]")) {
        var entry = store.admissions.find(function (x) { return x.id === e.target.dataset.admStatus; });
        if (entry) { entry.status = e.target.value; save("admissions"); renderAdmin(); toast("Status updated."); }
      }
    });

    $$(".modal-backdrop").forEach(function (bd) {
      bd.addEventListener("click", function (e) { if (e.target === bd) closeModal(bd.id); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        $$(".modal-backdrop:not([hidden])").forEach(function (bd) { closeModal(bd.id); });
        closeMenu();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeMenu();
    });

    // Demo class buttons
    ["#heroDemoBtn", "#bottomDemoBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", function () { setAdmissionIntent("demo"); navigate("admission"); });
    });

    // Student auth & admin demo buttons
    ["#studentAuthBtn", "#footerStudentBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", function () {
        if (currentAccount()) { switchTab("studentTabs", "overview"); navigate("student"); }
        else openAuthModal("login");
      });
    });
    var adminDemoBtn = $("#adminLoginBtn");
    if (adminDemoBtn) {
      adminDemoBtn.addEventListener("click", function () {
        store.adminSession = true;
        save("adminSession");
        switchTab("adminTabs", "dashboard");
        navigate("admin");
        toast("Admin Demo session started.", "success");
      });
    }
    var footerAdmin = $("#footerAdminBtn");
    if (footerAdmin) {
      footerAdmin.addEventListener("click", function () {
        navigate(store.adminSession ? "admin" : "adminlogin");
      });
    }
    var adminAccessForm = $("#adminAccessForm");
    if (adminAccessForm) {
      adminAccessForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var user = $("#adminAccessUser").value.trim().toLowerCase();
        var pass = $("#adminAccessPass").value;
        var errBox = $("#adminAccessError");
        if (user === "admin" && pass === "admin123") {
          errBox.hidden = true;
          store.adminSession = true;
          save("adminSession");
          $("#adminAccessUser").value = "";
          $("#adminAccessPass").value = "";
          switchTab("adminTabs", "dashboard");
          navigate("admin");
          toast("Welcome, Admin!", "success");
        } else {
          errBox.hidden = false;
          errBox.textContent = "Wrong Admin ID or Password. Demo: admin / admin123";
        }
      });
    }
    ["#studentLogoutBtn", "#profileLogoutBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", logoutStudent);
    });
    $("#adminLogoutBtn").addEventListener("click", function () {
      store.adminSession = false;
      save("adminSession");
      navigate("adminlogin");
      toast("Logged out of Admin Panel.", "success");
    });
    $("#loginForm").addEventListener("submit", handleLogin);
    $("#signupForm").addEventListener("submit", handleSignup);
    $("#oneClickStudentBtn").addEventListener("click", demoLogin);

    // Customize & Reset
    ["#customizeBtn", "#footerCustomizeBtn"].forEach(function (sel) {
      var el = $(sel); if (!el) return;
      el.addEventListener("click", openCustomize);
    });
    ["#modalResetBtn", "#footerResetBtn", "#adminAccessResetBtn"].forEach(function (sel) {
      var el = $(sel); if (!el) return;
      el.addEventListener("click", resetAll);
    });
    ["#setName", "#setTagline", "#setColor", "#setPhone", "#setWhatsapp", "#setAddress", "#setHours"].forEach(function (sel) {
      $(sel).addEventListener("input", readSettingInputs);
    });
    $("#setLogo").addEventListener("change", function () { handleLogoUpload(this.files[0]); this.value = ""; });
    $("#removeLogoBtn").addEventListener("click", function () {
      store.settings.logo = ""; save("settings"); applyBrand(); toast("Logo removed.");
    });
    $("#saveSettingsBtn").addEventListener("click", function () {
      readSettingInputs(); closeModal("customizeModal"); toast("Demo customized!", "success");
    });

    // Forms
    $("#admissionForm").addEventListener("submit", handleAdmissionSubmit);
    $("#enquiryForm").addEventListener("submit", handleEnquirySubmit);
    $("#studentForm").addEventListener("submit", handleStudentForm);
    $("#courseForm").addEventListener("submit", handleCourseForm);
    var batchForm = $("#batchForm"); if (batchForm) batchForm.addEventListener("submit", saveBatch);
    var teacherForm = $("#teacherForm"); if (teacherForm) teacherForm.addEventListener("submit", saveTeacher);
    var testForm = $("#testForm"); if (testForm) testForm.addEventListener("submit", saveTest);
    $("#noticeForm").addEventListener("submit", handleNoticeForm);
    $("#paymentForm").addEventListener("submit", handlePaymentForm);
    $("#studentSearch").addEventListener("input", renderAdminStudents);
    $("#studentFeeFilter").addEventListener("change", renderAdminStudents);
    $("#admissionSearch").addEventListener("input", renderAdminAdmissions);
    $("#admissionStatusFilter").addEventListener("change", renderAdminAdmissions);

    // Admin quick actions
    ["#addStudentBtn", "#quickAddStudent"].forEach(function (sel) {
      $(sel).addEventListener("click", function () { switchTab("adminTabs", "students"); openStudentModal(""); });
    });
    ["#addCourseBtn", "#quickAddCourse"].forEach(function (sel) {
      $(sel).addEventListener("click", function () { switchTab("adminTabs", "courses"); openCourseModal(""); });
    });
    var addBatchBtn = $("#addBatchBtn"); if (addBatchBtn) addBatchBtn.addEventListener("click", function(){ openBatchModal(); });
    var addTeacherBtn = $("#addTeacherBtn"); if (addTeacherBtn) addTeacherBtn.addEventListener("click", function(){ openTeacherModal(); });
    var addTestBtn = $("#addTestBtn"); if (addTestBtn) addTestBtn.addEventListener("click", function(){ openTestModal(); });
    var addBatchBtn = $("#addBatchBtn"); if (addBatchBtn) addBatchBtn.addEventListener("click", function(){ openBatchModal(); });
    var addTeacherBtn = $("#addTeacherBtn"); if (addTeacherBtn) addTeacherBtn.addEventListener("click", function(){ openTeacherModal(); });
    var addTestBtn = $("#addTestBtn"); if (addTestBtn) addTestBtn.addEventListener("click", function(){ openTestModal(); });
    $("#quickPostNotice").addEventListener("click", function () {
      switchTab("adminTabs", "notices"); $("#noticeTitle").focus();
    });
    ["#quickViewAdmissions", "#quickRemindAll"].forEach(function (sel) {
      $(sel).addEventListener("click", function () {
        if (sel === "#quickRemindAll") remindAll(); else switchTab("adminTabs", "admissions");
      });
    });
    $("#exportDataBtn").addEventListener("click", exportData);
    $("#printReportBtn").addEventListener("click", function () {
      document.body.classList.add("print-report");
      window.print();
    });
    $("#reportsResetBtn").addEventListener("click", resetAll);

    // MCQ test
    $("#mcqStartBtn").addEventListener("click", startMcq);
    $("#mcqRetakeBtn").addEventListener("click", startMcq);
    $("#mcqPrevBtn").addEventListener("click", function () {
      if (mcq.index > 0) { mcq.index--; renderMcqQuestion(); }
    });
    $("#mcqNextBtn").addEventListener("click", function () {
      if (mcq.index < mcq.questions.length - 1) { mcq.index++; renderMcqQuestion(); }
    });
    $("#mcqSubmitBtn").addEventListener("click", function () {
      var answered = Object.keys(mcq.answers).length;
      if (answered < mcq.questions.length && !window.confirm("You have answered " + answered + " of " + mcq.questions.length + " questions. Submit anyway?")) return;
      finishMcq(false);
    });
    $("#mcqOptions").addEventListener("change", function (e) {
      if (e.target.name === "mcqOpt") mcq.answers[mcq.index] = Number(e.target.value);
    });

    // Print receipt / note / report
    $("#printReceiptBtn").addEventListener("click", function () { window.print(); });
    $("#printNoteBtn").addEventListener("click", function () {
      document.body.classList.add("print-note");
      window.print();
    });
    window.addEventListener("afterprint", function () {
      document.body.classList.remove("print-note", "print-report");
    });
    $("#footerYear").textContent = String(new Date().getFullYear());
  }

  /* ---------- Boot ---------- */
  loadAll();
  applyBrand();
  bindEvents();
  syncAuthButtons();
  renderAll();
  showPage(VALID_PAGES.indexOf(location.hash.replace("#", "")) !== -1 ? location.hash.replace("#", "") : "home");
})();




