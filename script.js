/* =========================================================
   script.js — All logic for the coaching institute demo
   No backend, no libraries. Data lives in localStorage.
   ========================================================= */

(function () {
  "use strict";

  var D = window.DEMO_DATA;
  var PREFIX = "apex_demo_v1_";
  var VALID_PAGES = ["home", "courses", "admission", "contact", "student", "admin"];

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
    var c = store.courses.find(function (x) { return x.id === id; });
    return c ? c.name : "Course removed";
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
    store.students = readStore("students", D.students);
    store.notes = readStore("notes", D.notes);
    store.notices = readStore("notices", D.notices);
    store.admissions = readStore("admissions", D.admissions);
    store.mcqBest = readStore("mcqBest", 0);
  }
  function resetAll() {
    if (!window.confirm("Reset Demo?\n\nThis will restore the original coaching name, colors and all dummy data. Your changes will be removed.")) return;
    Object.keys(store).forEach(function (key) {
      try { localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
    });
    loadAll();
    applyBrand();
    renderAll();
    closeModal("customizeModal");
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

  /* ---------- Field validation ---------- */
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

  /* ---------- Navigation ---------- */
  function closeMenu() {
    $("#headerMenu").classList.remove("is-open");
    $("#navToggle").classList.remove("is-open");
    $("#navToggle").setAttribute("aria-expanded", "false");
  }
  function showPage(page) {
    if (VALID_PAGES.indexOf(page) === -1) page = "home";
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
    var badge = c.badge ? '<span class="pill course-badge">' + esc(c.badge) + "</span>" : "";
    var syllabus = (c.syllabus || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    return '<article class="course-card">' +
      badge +
      "<h3>" + esc(c.name) + "</h3>" +
      '<p class="course-desc">' + esc(c.description || "Live classes, notes and regular tests.") + "</p>" +
      '<div class="course-meta"><div><span>Class</span><strong>' + esc(c.className) + "</strong></div>" +
      "<div><span>Duration</span><strong>" + esc(c.duration) + "</strong></div></div>" +
      '<p class="course-timing">◷ ' + esc(c.timing) + "</p>" +
      (detailed ? '<p class="syllabus-title">Syllabus &amp; Highlights</p><ul class="syllabus-list">' + syllabus + "</ul>" : "") +
      '<div class="course-fee">' + inr(c.fee) + " <small>/ full course</small></div>" +
      '<button class="btn btn-primary" type="button" data-apply-course="' + esc(c.id) + '">Apply for this Course</button>' +
      "</article>";
  }
  function noticeItemHTML(n) {
    return '<div class="list-item"><strong>' + esc(n.title) + "</strong><p>" + esc(n.body) + "</p><small>Posted " + esc(n.date) + "</small></div>";
  }

  /* ---------- Home ---------- */
  function renderHome() {
    $("#homeStats").innerHTML = D.homeStats.map(function (s) {
      return '<div class="stat-mini"><strong>' + esc(s.value) + "</strong><span>" + esc(s.label) + "</span></div>";
    }).join("");

    $("#homeToppers").innerHTML = D.toppers.map(function (t, i) {
      return '<article class="topper-card" style="animation-delay:' + (i * 0.05) + 's">' +
        '<div class="topper-rank">' + esc(t.rank.replace("Rank ", "#")) + "</div>" +
        "<div><h3>" + esc(t.name) + '</h3><div class="topper-score">' + esc(t.score) + " · " + esc(t.exam) + "</div>" +
        "<p>" + esc(t.quote) + "</p></div></article>";
    }).join("");

    $("#homeCourses").innerHTML = store.courses.slice(0, 3).map(function (c) { return courseCardHTML(c, false); }).join("");

    $("#homeReviews").innerHTML = D.reviews.map(function (r) {
      var initials = r.name.split(" ").filter(function (w) { return !/^(Mrs\.|Mr\.)$/.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join("");
      return '<article class="review-card">' +
        '<div class="stars" aria-label="' + r.rating + ' out of 5 stars">' + "★".repeat(r.rating) + "☆".repeat(5 - r.rating) + "</div>" +
        "<p>“" + esc(r.text) + "”</p>" +
        '<div class="review-person"><div class="avatar">' + esc(initials) + "</div><div><strong>" + esc(r.name) + "</strong><small>" + esc(r.role) + "</small></div></div>" +
        "</article>";
    }).join("");
  }

  /* ---------- Courses ---------- */
  var courseFilter = "All";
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
  }

  /* ---------- Admission ---------- */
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
  function renderAdmission() {
    populateCourseSelects();
  }
  function handleAdmissionSubmit(e) {
    e.preventDefault();
    clearErrors(e.target);
    var ok = true;
    var firstInvalid = null;
    function track(res, id) { if (!res) { ok = false; if (!firstInvalid) firstInvalid = $("#" + id); } }
    track(checkName("admName", "student name"), "admName");
    var phoneOk = checkPhone("admPhone"); $("#admPhone").value = $("#admPhone").value.replace(/\D/g, "").slice(0, 10);
    track(phoneOk, "admPhone");
    var email = $("#admEmail").value.trim();
    track(setError("admEmail", email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Enter a valid email address." : ""), "admEmail");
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
      email: email,
      className: $("#admClass").value,
      courseId: $("#admCourse").value,
      guardian: $("#admGuardian").value.trim(),
      mode: $("#admMode").value,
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
    toast("Saved! It now appears in Admin Panel → Admissions.", "success");
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------- Student Panel ---------- */
  var mcq = { questions: [], index: 0, answers: {}, secondsLeft: 120, timerId: null, active: false };

  function demoStudent() {
    return store.students.find(function (s) { return s.id === store.settings.demoStudentId; }) ||
      store.students[0] || clone(D.students[0]);
  }
  function attendanceOf(stu) {
    var recs = stu.attendance || [];
    var present = recs.filter(function (r) { return r.status === "Present"; }).length;
    var pct = recs.length ? Math.round((present / recs.length) * 100) : 0;
    return { pct: pct, present: present, absent: recs.length - present, total: recs.length };
  }
  function renderStudent() {
    var stu = demoStudent();
    var att = attendanceOf(stu);
    var marks = stu.marks || [];
    var avg = marks.length ? Math.round(marks.reduce(function (a, m) { return a + (m.score / m.total) * 100; }, 0) / marks.length) : 0;
    var paid = Number(stu.feePaid) || 0;
    var total = Number(stu.feeTotal) || 0;
    var due = Math.max(0, total - paid);

    $("#studentName").textContent = stu.name;
    $("#studentMeta").textContent = stu.className + " · " + courseName(stu.courseId) + " · Demo Student Account (" + stu.id + ")";
    $("#stuAttendancePct").textContent = att.pct + "%";
    $("#stuAttendanceBar").style.width = att.pct + "%";
    $("#stuAttendanceDetail").textContent = att.present + " present · " + att.absent + " absent out of " + att.total + " classes";
    $("#stuAvgMarks").textContent = avg + "%";
    $("#stuTestsCount").textContent = "Based on " + marks.length + " tests";
    $("#stuFeeStatus").textContent = due === 0 ? "Paid" : "Pending";
    $("#stuFeeStatus").style.color = due === 0 ? "var(--success)" : "var(--warning)";
    $("#stuFeeDetail").textContent = "Paid " + inr(paid) + " of " + inr(total) + (due ? " · Due " + inr(due) : " · No dues");
    $("#stuNoticeCount").textContent = store.notices.length;

    $("#stuMarksBody").innerHTML = marks.length ? marks.map(function (m) {
      var pct = Math.round((m.score / m.total) * 100);
      return "<tr><td><strong>" + esc(m.test) + '</strong><span class="cell-sub">' + esc(m.date) + "</span></td>" +
        "<td>" + esc(m.subject) + "</td><td>" + esc(m.score) + " / " + esc(m.total) + "</td>" +
        '<td><span class="badge ' + (pct >= 75 ? "badge-paid" : "badge-pending") + '">' + pct + "%</span></td></tr>";
    }).join("") : '<tr><td colspan="4" class="empty-state">No test marks yet.</td></tr>';

    var latest = store.notices.slice(0, 2);
    $("#stuOverviewNotices").innerHTML = latest.length ? latest.map(noticeItemHTML).join("") : '<div class="empty-state">No notices yet.</div>';
    $("#stuFeeBox").innerHTML =
      '<div class="fee-numbers"><div><span>Total Course Fee</span><strong>' + inr(total) + "</strong></div>" +
      "<div><span>Amount Paid</span><strong>" + inr(paid) + "</strong></div>" +
      '<div><span>Balance</span><strong style="color:' + (due ? "var(--warning)" : "var(--success)") + '">' + inr(due) + "</strong></div></div>" +
      '<span class="badge ' + (due ? "badge-pending" : "badge-paid") + '">' + (due ? "Payment Pending · Due " + esc(stu.dueDate || "soon") : "Fully Paid") + "</span>";

    $("#stuNotesGrid").innerHTML = store.notes.length ? store.notes.map(function (n) {
      return '<div class="note-card"><h3>' + esc(n.title) + "</h3>" +
        "<p>" + esc(n.subject) + " · " + esc(n.className) + " · " + esc(n.size) + "</p>" +
        '<button class="btn btn-outline btn-sm" type="button" data-view-note="' + esc(n.id) + '">Open Note</button></div>';
    }).join("") : '<div class="empty-state">No notes posted yet.</div>';
    $("#notesCountPill").textContent = store.notes.length + " notes";

    $("#stuNoticesList").innerHTML = store.notices.length ? store.notices.map(noticeItemHTML).join("") : '<div class="empty-state">No notices yet. Admin can post one.</div>';

    $("#mcqBestScore").textContent = store.mcqBest ? "Your best score so far: " + store.mcqBest + "%" : "Your best score will appear here.";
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
    var board = D.leaderboard.concat([{ name: "You (" + demoStudent().name + ")", score: pct, isYou: true }])
      .sort(function (a, b) { return b.score - a.score; });
    var rank = board.findIndex(function (x) { return x.isYou; }) + 1;

    $("#mcqResultHeadline").textContent = timedOut ? "Time's up! Here is your result." : "Test Completed!";
    $("#mcqResultScore").textContent = score + " / " + mcq.questions.length + " (" + pct + "%)";
    $("#mcqResultRank").textContent = "Your rank: #" + rank + " out of " + board.length + " demo participants · Best score: " + store.mcqBest + "%";
    $("#mcqLeaderboard").innerHTML = board.map(function (x, i) {
      return '<div class="lb-row' + (x.isYou ? " is-you" : "") + '"><span class="lb-pos">#' + (i + 1) + "</span>" +
        "<span>" + esc(x.name) + "</span><span>" + x.score + "%</span></div>";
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
    $("#dashStudents").textContent = store.students.length;
    $("#dashAdmissions").textContent = store.admissions.length;
    $("#dashPaid").textContent = inr(totalPaid);
    $("#dashPending").textContent = inr(totalDue);
    $("#dashPendingCount").textContent = pendingCount + " student" + (pendingCount === 1 ? "" : "s") + " pending";
    $("#admissionCountPill").textContent = store.admissions.length + " entries";
    $("#adminNoticeCountPill").textContent = store.notices.length + " notices";

    $("#dashRecentAdmissions").innerHTML = store.admissions.length ? store.admissions.slice(0, 4).map(function (a) {
      return '<div class="list-item"><strong>' + esc(a.name) + ' <span class="badge badge-new">' + (a.demoOnly ? "Demo" : "Admission") + "</span></strong>" +
        "<p>" + esc(a.className) + " · " + esc(courseName(a.courseId)) + "</p><small>" + esc(a.date) + " · " + esc(a.phone) + "</small></div>";
    }).join("") : '<div class="empty-state">No admission entries yet.</div>';

    renderAdminStudents();
    renderAdminCourses();
    renderAdminAdmissions();
    $("#adminNoticesList").innerHTML = store.notices.length ? store.notices.map(function (n) {
      return '<div class="list-item"><strong>' + esc(n.title) + "</strong><p>" + esc(n.body) + "</p>" +
        '<small>' + esc(n.date) + ' · <button class="text-link" type="button" data-notice-del="' + esc(n.id) + '">Delete</button></small></div>';
    }).join("") : '<div class="empty-state">No notices posted yet.</div>';
  }
  function renderAdminStudents() {
    var q = ($("#studentSearch").value || "").trim().toLowerCase();
    var list = store.students.filter(function (s) {
      return !q || [s.name, s.className, s.phone, courseName(s.courseId)].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    $("#adminStudentsBody").innerHTML = list.length ? list.map(function (s) {
      var att = attendanceOf(s);
      var due = Math.max(0, (Number(s.feeTotal) || 0) - (Number(s.feePaid) || 0));
      return "<tr><td><strong>" + esc(s.name) + '</strong><span class="cell-sub">' + esc(s.id) + " · " + esc(s.phone) + "</span></td>" +
        "<td>" + esc(s.className) + "</td><td>" + esc(courseName(s.courseId)) + "</td>" +
        "<td>" + att.pct + "%</td>" +
        '<td><span class="badge ' + (due ? "badge-pending" : "badge-paid") + '">' + (due ? "Due " + inr(due) : "Paid") + "</span></td>" +
        '<td><div class="row-actions">' +
        '<button class="action-btn" type="button" data-stu-edit="' + esc(s.id) + '">Edit</button>' +
        (due ? '<button class="action-btn whatsapp" type="button" data-stu-remind="' + esc(s.id) + '">Remind</button>' : "") +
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
  function renderAdminAdmissions() {
    $("#adminAdmissionsBody").innerHTML = store.admissions.length ? store.admissions.map(function (a) {
      var statuses = ["New", "Contacted", "Converted"];
      return "<tr><td>" + esc(a.date) + "</td><td><strong>" + esc(a.name) + '</strong><span class="cell-sub">' + esc(a.className) + "</span></td>" +
        "<td>" + esc(a.phone) + '<span class="cell-sub">' + esc(a.email || "No email") + "</span></td>" +
        "<td>" + esc(courseName(a.courseId)) + '<span class="cell-sub">' + (a.demoOnly ? "Free Demo Class" : "Admission Enquiry") + " · " + esc(a.mode || "Offline") + "</span></td>" +
        '<td><select class="status-select" data-adm-status="' + esc(a.id) + '" aria-label="Status for ' + esc(a.name) + '">' +
        statuses.map(function (st) { return '<option value="' + st + '"' + (a.status === st ? " selected" : "") + ">" + st + "</option>"; }).join("") + "</select></td>" +
        '<td><button class="action-btn danger" type="button" data-adm-del="' + esc(a.id) + '">Delete</button></td></tr>';
    }).join("") : '<tr><td colspan="6" class="empty-state">No admission form entries yet.</td></tr>';
  }

  /* ---------- WhatsApp fee reminders ---------- */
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
    store.settings.hours = store.settings.hours || D.settings.hours;
    save("settings");
    applyBrand();
    renderStudent();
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
    populateCourseSelects();
    $("#stuFormCourse").value = s ? s.courseId : "";
    openModal("studentModal");
  }
  function handleStudentForm(e) {
    e.preventDefault();
    clearErrors(e.target);
    var ok = true;
    function track(res, id) { if (!res) { ok = false; } }
    track(checkName("stuFormName", "student name"), "stuFormName");
    track(checkPhone("stuFormPhone"), "stuFormPhone");
    track(setError("stuFormClass", $("#stuFormClass").value ? "" : "Please select a class."), "stuFormClass");
    track(setError("stuFormCourse", $("#stuFormCourse").value ? "" : "Please select a course."), "stuFormCourse");
    var total = Number($("#stuFormTotal").value);
    var paid = Number($("#stuFormPaid").value);
    track(setError("stuFormTotal", $("#stuFormTotal").value !== "" && total >= 0 ? "" : "Enter a valid total fee."), "stuFormTotal");
    track(setError("stuFormPaid", $("#stuFormPaid").value !== "" && paid >= 0 ? "" : "Enter a valid paid amount."), "stuFormPaid");
    if (ok && paid > total) { setError("stuFormPaid", "Paid fee cannot be more than total fee."); ok = false; }
    if (!ok) { toast("Please fix the highlighted fields.", "error"); return; }

    var data = {
      name: $("#stuFormName").value.trim(),
      phone: $("#stuFormPhone").value.replace(/\D/g, ""),
      className: $("#stuFormClass").value,
      courseId: $("#stuFormCourse").value,
      feeTotal: total,
      feePaid: paid,
      guardian: $("#stuFormGuardian").value.trim()
    };
    var editId = $("#stuEditId").value;
    if (editId) {
      var existing = store.students.find(function (x) { return x.id === editId; });
      if (existing) Object.assign(existing, data);
      toast("Student updated.", "success");
    } else {
      var newId = "STU" + Math.floor(1000 + Math.random() * 9000);
      while (store.students.some(function (x) { return x.id === newId; })) newId = "STU" + Math.floor(1000 + Math.random() * 9000);
      store.students.unshift(Object.assign({
        id: newId, email: "", joined: today(),
        dueDate: paid >= total ? "Paid in full" : "15 Jan 2027",
        attendance: [], marks: []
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
      badge: ""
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
    store.notices.unshift({ id: uid("NOT"), title: title, body: body, date: today() });
    save("notices");
    e.target.reset();
    renderStudent();
    renderAdmin();
    toast("Notice posted! It is now visible in the Student Panel.", "success");
  }

  /* ---------- Tabs ---------- */
  function switchTab(panelId, name) {
    var root = $("#" + panelId);
    $$(".tab", root).forEach(function (b) { b.classList.toggle("is-active", b.dataset.tab === name); });
    $$("[data-tab-content]", root).forEach(function (p) { p.classList.toggle("is-active", p.dataset.tabContent === name); });
  }

  /* ---------- Event wiring ---------- */
  function bindEvents() {
    window.addEventListener("hashchange", function () {
      showPage(VALID_PAGES.indexOf(location.hash.replace("#", "")) !== -1 ? location.hash.replace("#", "") : "home");
    });

    $("#navToggle").addEventListener("click", function () {
      var open = $("#headerMenu").classList.toggle("is-open");
      this.classList.toggle("is-open", open);
      this.setAttribute("aria-expanded", String(open));
    });

    // All click actions in one delegated listener
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-page], [data-filter], [data-apply-course], [data-tab], [data-jump-tab], [data-view-note], [data-stu-edit], [data-stu-del], [data-stu-remind], [data-course-edit], [data-course-del], [data-adm-del], [data-notice-del], [data-close-modal], [data-color]");
      if (!t) return;

      if (t.dataset.page) { e.preventDefault(); navigate(t.dataset.page); return; }
      if (t.dataset.filter) { courseFilter = t.dataset.filter; renderCourses(); return; }
      if (t.dataset.applyCourse) { setAdmissionIntent("admission", t.dataset.applyCourse); navigate("admission"); return; }
      if (t.dataset.tab && t.closest(".tabs")) { switchTab(t.closest(".tabs").id, t.dataset.tab); return; }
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
      if (t.dataset.stuEdit) { openStudentModal(t.dataset.stuEdit); return; }
      if (t.dataset.stuDel) {
        var sd = store.students.find(function (x) { return x.id === t.dataset.stuDel; });
        if (sd && window.confirm("Delete student " + sd.name + "?")) {
          store.students = store.students.filter(function (x) { return x.id !== sd.id; });
          save("students"); renderAdmin(); renderStudent(); toast("Student deleted.");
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
      if (t.dataset.admDel) {
        if (window.confirm("Delete this admission entry?")) {
          store.admissions = store.admissions.filter(function (x) { return x.id !== t.dataset.admDel; });
          save("admissions"); renderAdmin(); toast("Admission entry deleted.");
        }
        return;
      }
      if (t.dataset.noticeDel) {
        if (window.confirm("Delete this notice?")) {
          store.notices = store.notices.filter(function (x) { return x.id !== t.dataset.noticeDel; });
          save("notices"); renderStudent(); renderAdmin(); toast("Notice deleted.");
        }
        return;
      }
      if (t.dataset.closeModal) { closeModal(t.dataset.closeModal); return; }
      if (t.dataset.color) {
        $("#setColor").value = t.dataset.color;
        readSettingInputs();
        return;
      }
    });

    document.addEventListener("change", function (e) {
      if (e.target.matches("[data-adm-status]")) {
        var entry = store.admissions.find(function (x) { return x.id === e.target.dataset.admStatus; });
        if (entry) { entry.status = e.target.value; save("admissions"); renderAdmin(); toast("Status updated."); }
      }
    });

    // Close modals on backdrop click / Escape
    $$(".modal-backdrop").forEach(function (bd) {
      bd.addEventListener("click", function (e) { if (e.target === bd) closeModal(bd.id); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") $$(".modal-backdrop:not([hidden])").forEach(function (bd) { closeModal(bd.id); });
    });

    // Demo class buttons
    ["#heroDemoBtn", "#heroCardDemoBtn", "#bottomDemoBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", function () {
        setAdmissionIntent("demo");
        navigate("admission");
      });
    });

    // One-click panel logins
    ["#studentLoginBtn", "#footerStudentBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", function () { switchTab("studentTabs", "overview"); navigate("student"); });
    });
    ["#adminLoginBtn", "#footerAdminBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", function () { switchTab("adminTabs", "dashboard"); navigate("admin"); });
    });
    $("#studentLogoutBtn").addEventListener("click", function () { navigate("home"); });
    $("#adminLogoutBtn").addEventListener("click", function () { navigate("home"); });

    // Customize & Reset
    ["#customizeBtn", "#footerCustomizeBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", openCustomize);
    });
    ["#modalResetBtn", "#footerResetBtn"].forEach(function (sel) {
      $(sel).addEventListener("click", resetAll);
    });
    ["#setName", "#setTagline", "#setColor", "#setPhone", "#setWhatsapp", "#setAddress"].forEach(function (sel) {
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
    $("#studentForm").addEventListener("submit", handleStudentForm);
    $("#courseForm").addEventListener("submit", handleCourseForm);
    $("#noticeForm").addEventListener("submit", handleNoticeForm);
    $("#studentSearch").addEventListener("input", renderAdminStudents);

    // Admin quick actions & buttons
    ["#addStudentBtn", "#quickAddStudent"].forEach(function (sel) {
      $(sel).addEventListener("click", function () {
        switchTab("adminTabs", "students"); openStudentModal("");
      });
    });
    $("#addCourseBtn").addEventListener("click", function () { openCourseModal(""); });
    $("#quickPostNotice").addEventListener("click", function () {
      switchTab("adminTabs", "notices"); $("#noticeTitle").focus();
    });
    $("#quickRemindAll").addEventListener("click", remindAll);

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

    // Print receipt / note
    $("#printReceiptBtn").addEventListener("click", function () { window.print(); });
    $("#printNoteBtn").addEventListener("click", function () {
      document.body.classList.add("print-note");
      window.print();
    });
    window.addEventListener("afterprint", function () { document.body.classList.remove("print-note"); });
    $("#footerYear").textContent = String(new Date().getFullYear());
  }

  /* ---------- Boot ---------- */
  loadAll();
  applyBrand();
  bindEvents();
  renderAll();
  showPage(VALID_PAGES.indexOf(location.hash.replace("#", "")) !== -1 ? location.hash.replace("#", "") : "home");
})();
