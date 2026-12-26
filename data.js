/* =========================================================
   data.js — ALL DUMMY DATA FOR THE DEMO
   Nothing here is real. script.js copies these defaults into
   localStorage on first visit so edits stay after refresh.
   ========================================================= */

(function () {
  "use strict";

  var CLASS_DATES = [
    "10 Nov", "12 Nov", "14 Nov", "17 Nov", "19 Nov", "21 Nov",
    "24 Nov", "26 Nov", "28 Nov", "01 Dec", "03 Dec", "05 Dec"
  ];

  // Turns a pattern like "PPA PPPP APPP" into dated attendance records.
  function makeAttendance(pattern) {
    var chars = pattern.replace(/\s+/g, "").split("");
    return chars.map(function (ch, i) {
      return { date: CLASS_DATES[i % CLASS_DATES.length], status: ch === "A" ? "Absent" : "Present" };
    });
  }

  function makeMarks(scores) {
    var subjects = ["Mathematics", "Physics", "Chemistry", "English"];
    var tests = ["Unit Test 1", "Unit Test 2", "Half Yearly", "Mock Test"];
    return subjects.map(function (subject, i) {
      return {
        test: tests[i],
        subject: subject,
        score: scores[i],
        total: 100,
        date: ["18 Nov", "25 Nov", "02 Dec", "09 Dec"][i]
      };
    });
  }

  window.DEMO_DATA = {
    settings: {
      name: "Apex Scholar Academy",
      tagline: "Clarity in Concepts. Confidence in Exams.",
      themeColor: "#2563eb",
      logo: "",
      phone: "+91 98765 43210",
      whatsapp: "919876543210",
      address: "2nd Floor, Knowledge Plaza, Main Road, Sector 14, Gurugram",
      hours: "Mon – Sat: 8:00 AM – 8:00 PM | Sun: 9:00 AM – 2:00 PM",
      demoStudentId: "STU1001"
    },

    homeStats: [
      { value: "500+", label: "Students Taught" },
      { value: "98%", label: "Board Selections" },
      { value: "12 Yrs", label: "Teaching Experience" },
      { value: "1:20", label: "Student–Teacher Ratio" }
    ],

    courses: [
      {
        id: "C1",
        name: "Class 12 Science Board Mastery",
        className: "Class 12",
        fee: 24000,
        duration: "9 Months",
        timing: "Mon–Sat · 4:00 PM – 7:00 PM",
        badge: "Best Seller",
        description: "Complete board preparation with concept classes, previous-year papers and weekly tests.",
        syllabus: ["Physics", "Chemistry", "Mathematics", "English", "Weekly Tests", "Doubt Sessions"]
      },
      {
        id: "C2",
        name: "JEE Main Crash Batch",
        className: "Class 12 / Dropper",
        fee: 32000,
        duration: "6 Months",
        timing: "Mon–Sat · 8:00 AM – 11:00 AM",
        badge: "New Batch",
        description: "Fast-paced problem solving and full-length mock tests for JEE Main aspirants.",
        syllabus: ["Mechanics", "Electrodynamics", "Organic Chemistry", "Calculus", "Mock Tests", "Analysis"]
      },
      {
        id: "C3",
        name: "Class 10 Foundation Pro",
        className: "Class 10",
        fee: 18000,
        duration: "10 Months",
        timing: "Mon–Sat · 4:30 PM – 7:00 PM",
        badge: "Most Popular",
        description: "Strong concepts for Class 10 boards and early preparation for higher classes.",
        syllabus: ["Mathematics", "Science", "Social Science", "English", "Sample Papers", "Revision"]
      },
      {
        id: "C4",
        name: "NEET Biology & Chemistry",
        className: "Class 12 / Dropper",
        fee: 28000,
        duration: "8 Months",
        timing: "Tue–Sun · 9:00 AM – 12:00 PM",
        badge: "Limited Seats",
        description: "NCERT-focused teaching with diagram drills and daily practice questions.",
        syllabus: ["Botany", "Zoology", "Organic Chemistry", "Physical Chemistry", "NCERT Drills", "Tests"]
      },
      {
        id: "C5",
        name: "Class 11 Science Core",
        className: "Class 11",
        fee: 22000,
        duration: "10 Months",
        timing: "Mon–Sat · 4:00 PM – 6:30 PM",
        badge: "",
        description: "Build a solid base in Class 11 so Class 12 and competitive exams feel easy.",
        syllabus: ["Mechanics", "Thermodynamics", "Chemical Bonding", "Algebra", "Practical Focus", "Tests"]
      },
      {
        id: "C6",
        name: "Class 9 Foundation Builder",
        className: "Class 9",
        fee: 14500,
        duration: "10 Months",
        timing: "Mon–Fri · 5:00 PM – 7:00 PM",
        badge: "",
        description: "Study habits, clear fundamentals and regular assessment for younger students.",
        syllabus: ["Mathematics", "Science", "English", "Social Science", "Weekly Quiz", "Notes"]
      }
    ],

    toppers: [
      { name: "Riya Sharma", rank: "Rank 1", score: "98.4%", exam: "Class 12 Boards", course: "Science Board Mastery", quote: "Weekly tests made exams feel routine." },
      { name: "Mohan Patel", rank: "Rank 2", score: "99.2 percentile", exam: "JEE Main", course: "JEE Main Crash Batch", quote: "Doubt classes cleared every weak topic." },
      { name: "Kavya Agarwal", rank: "Rank 3", score: "97.8%", exam: "Class 10 Boards", course: "Class 10 Foundation Pro", quote: "Notes were short, clear and complete." },
      { name: "Aditya Rao", rank: "Rank 4", score: "96.6%", exam: "Class 12 Boards", course: "Science Board Mastery", quote: "Small batches meant personal attention." },
      { name: "Sana Khan", rank: "Rank 5", score: "680 / 720", exam: "NEET UG", course: "NEET Biology & Chemistry", quote: "Daily NCERT practice changed everything." },
      { name: "Dev Malhotra", rank: "Rank 6", score: "95.4%", exam: "Class 10 Boards", course: "Class 10 Foundation Pro", quote: "Teachers tracked my progress every week." }
    ],

    reviews: [
      { name: "Mrs. Neha Sharma", role: "Parent of Riya, Class 12", rating: 5, text: "The teachers genuinely care about every child. Riya's confidence grew within two months and her board result was excellent." },
      { name: "Mr. Vikram Patel", role: "Parent of Mohan, Dropper", rating: 5, text: "Transparent fees, regular tests and honest feedback. The crash batch gave Mohan a clear plan for JEE Main." },
      { name: "Ananya Gupta", role: "Class 10 Student", rating: 5, text: "Concepts are explained with simple examples. The printed notes and weekly mock tests helped me a lot." },
      { name: "Mr. Rajesh Agarwal", role: "Parent of Kavya, Class 10", rating: 5, text: "Small batch size was the main reason we joined. Kavya never hesitated to ask questions in class." },
      { name: "Sana Khan", role: "NEET Aspirant", rating: 5, text: "The NCERT-focused classes and daily practice questions made biology my strongest subject." },
      { name: "Mrs. Pooja Rao", role: "Parent of Aditya, Class 12", rating: 4, text: "Very disciplined institute with consistent communication. We always knew how Aditya was performing." }
    ],

    students: [
      {
        id: "STU1001", name: "Aarav Sharma", phone: "9876543210", email: "aarav@example.com",
        className: "Class 12", courseId: "C1", guardian: "Mr. Rajesh Sharma",
        feeTotal: 24000, feePaid: 18000, dueDate: "15 Jan 2027", joined: "10 Nov 2026",
        attendance: makeAttendance("PPPA PPPP APPA"),
        marks: makeMarks([88, 84, 91, 82])
      },
      {
        id: "STU1002", name: "Diya Verma", phone: "9811223344", email: "diya@example.com",
        className: "Class 10", courseId: "C3", guardian: "Mrs. Sunita Verma",
        feeTotal: 18000, feePaid: 18000, dueDate: "Paid in full", joined: "12 Nov 2026",
        attendance: makeAttendance("PPPP PAPP PPPP"),
        marks: makeMarks([92, 89, 94, 90])
      },
      {
        id: "STU1003", name: "Kabir Singh", phone: "9822334455", email: "kabir@example.com",
        className: "Class 12 / Dropper", courseId: "C2", guardian: "Mr. Harpreet Singh",
        feeTotal: 32000, feePaid: 16000, dueDate: "20 Dec 2026", joined: "14 Nov 2026",
        attendance: makeAttendance("PPAA PPPA PAPP"),
        marks: makeMarks([79, 83, 76, 81])
      },
      {
        id: "STU1004", name: "Meera Nair", phone: "9833445566", email: "meera@example.com",
        className: "Class 12 / Dropper", courseId: "C4", guardian: "Mrs. Kavita Nair",
        feeTotal: 28000, feePaid: 28000, dueDate: "Paid in full", joined: "15 Nov 2026",
        attendance: makeAttendance("PPPP PPPP APPA"),
        marks: makeMarks([85, 87, 93, 88])
      },
      {
        id: "STU1005", name: "Rohan Mehta", phone: "9844556677", email: "rohan@example.com",
        className: "Class 11", courseId: "C5", guardian: "Mr. Sanjay Mehta",
        feeTotal: 22000, feePaid: 11000, dueDate: "10 Jan 2027", joined: "17 Nov 2026",
        attendance: makeAttendance("PAPP PPPA PPPP"),
        marks: makeMarks([74, 78, 80, 72])
      },
      {
        id: "STU1006", name: "Ishita Joshi", phone: "9855667788", email: "ishita@example.com",
        className: "Class 9", courseId: "C6", guardian: "Mrs. Anjali Joshi",
        feeTotal: 14500, feePaid: 14500, dueDate: "Paid in full", joined: "19 Nov 2026",
        attendance: makeAttendance("PPPP PPPP PPPP"),
        marks: makeMarks([90, 86, 88, 92])
      },
      {
        id: "STU1007", name: "Arjun Kapoor", phone: "9866778899", email: "arjun@example.com",
        className: "Class 10", courseId: "C3", guardian: "Mr. Manish Kapoor",
        feeTotal: 18000, feePaid: 9000, dueDate: "05 Jan 2027", joined: "21 Nov 2026",
        attendance: makeAttendance("PPA APPP PAPP"),
        marks: makeMarks([68, 72, 70, 75])
      },
      {
        id: "STU1008", name: "Tanvi Bansal", phone: "9877889900", email: "tanvi@example.com",
        className: "Class 12", courseId: "C1", guardian: "Mrs. Rekha Bansal",
        feeTotal: 24000, feePaid: 24000, dueDate: "Paid in full", joined: "24 Nov 2026",
        attendance: makeAttendance("PPPP PAPP PPPP"),
        marks: makeMarks([94, 90, 92, 89])
      }
    ],

    notes: [
      {
        id: "N1", title: "Quadratic Equations — Formula Sheet", subject: "Mathematics", className: "Class 10",
        size: "2.4 MB", date: "02 Dec 2026",
        content: "QUADRATIC EQUATIONS — QUICK REVISION\n\n1. Standard form: ax² + bx + c = 0, where a ≠ 0.\n2. Quadratic formula: x = (-b ± √(b² - 4ac)) / 2a\n3. Discriminant D = b² - 4ac:\n   • D > 0 → two distinct real roots\n   • D = 0 → two equal real roots\n   • D < 0 → no real roots\n4. Sum of roots = -b/a ; Product of roots = c/a\n5. Factorisation method: split the middle term so that the product equals a × c.\n\nPractice: Solve 2x² - 7x + 3 = 0 by both methods.\nAnswer: x = 3 and x = 1/2."
      },
      {
        id: "N2", title: "Newton's Laws — Solved Examples", subject: "Physics", className: "Class 12",
        size: "3.1 MB", date: "28 Nov 2026",
        content: "NEWTON'S LAWS OF MOTION\n\nFirst Law: A body stays at rest or in uniform motion unless an external unbalanced force acts on it.\nSecond Law: F = ma (force equals mass times acceleration).\nThird Law: Every action has an equal and opposite reaction on a different body.\n\nSolved Example:\nA 5 kg block is pushed with a net force of 20 N. Find acceleration.\na = F/m = 20/5 = 4 m/s².\n\nCommon mistake: Action and reaction never cancel each other because they act on two different bodies."
      },
      {
        id: "N3", title: "Chemical Bonding — Key Concepts", subject: "Chemistry", className: "Class 11",
        size: "2.8 MB", date: "24 Nov 2026",
        content: "CHEMICAL BONDING — STUDY NOTES\n\n• Ionic bond: transfer of electrons (usually metal + non-metal).\n• Covalent bond: sharing of electrons (usually non-metal + non-metal).\n• VSEPR shapes: CH4 tetrahedral, NH3 pyramidal, H2O bent.\n• Hybridisation: sp (linear), sp² (trigonal planar), sp³ (tetrahedral).\n\nTip: Count electron pairs around the central atom first, then decide the shape."
      },
      {
        id: "N4", title: "Trigonometry Identities Chart", subject: "Mathematics", className: "Class 12",
        size: "1.6 MB", date: "21 Nov 2026",
        content: "TRIGONOMETRY — MUST-KNOW IDENTITIES\n\nsin²θ + cos²θ = 1\n1 + tan²θ = sec²θ\n1 + cot²θ = cosec²θ\nsin(A + B) = sinA cosB + cosA sinB\ncos(A + B) = cosA cosB - sinA sinB\nsin 2θ = 2 sinθ cosθ\ncos 2θ = cos²θ - sin²θ"
      },
      {
        id: "N5", title: "Biology: Cell Organelles Summary", subject: "Biology", className: "Class 12 / Dropper",
        size: "4.0 MB", date: "17 Nov 2026",
        content: "CELL ORGANELLES — NCERT SUMMARY\n\n• Mitochondria: ATP production, has its own DNA (semi-autonomous).\n• Ribosomes: protein synthesis; 70S in prokaryotes, 80S in eukaryotes.\n• Golgi apparatus: packaging and modification of proteins.\n• Lysosomes: digestive enzymes, 'suicide bags' of the cell.\n• Chloroplast: photosynthesis in plant cells.\n\nRemember: Nucleus controls cell activities; cell membrane is selectively permeable."
      },
      {
        id: "N6", title: "English Writing Skills — Formats", subject: "English", className: "Class 10",
        size: "1.2 MB", date: "12 Nov 2026",
        content: "WRITING SKILLS — FORMAT REMINDER\n\nFormal Letter:\nSender's address → Date → Receiver's address → Subject → Salutation → Body → Complimentary close → Name\n\nAnalytical Paragraph:\nIntroduction → Key points with data → Comparison → Conclusion\n\nCheck spelling, punctuation and word limit before submitting."
      }
    ],

    notices: [
      {
        id: "NOT1", title: "Unit Test 3 — Schedule",
        body: "Unit Test 3 for all Class 10 and Class 12 batches will be held on Saturday at 10:00 AM. Please bring your pen and ruler. Syllabus is given in the notes section.",
        date: "22 Dec 2026"
      },
      {
        id: "NOT2", title: "Demo Class for New Students",
        body: "A free demo class for Class 9, 10, 11 and 12 will be held this Saturday at 11:00 AM. Parents are welcome to attend.",
        date: "19 Dec 2026"
      },
      {
        id: "NOT3", title: "Winter Break Timings",
        body: "From 28 Dec to 02 Jan, classes will run from 9:00 AM to 12:30 PM. Regular timings resume on 04 Jan.",
        date: "15 Dec 2026"
      }
    ],

    admissions: [
      {
        id: "ADM1001", date: "20 Dec 2026", name: "Priya Kumari", phone: "9899001122",
        email: "priya@example.com", className: "Class 11", courseId: "C5",
        guardian: "Mrs. Savita Kumari", mode: "Offline", demoOnly: false, status: "New"
      },
      {
        id: "ADM1002", date: "21 Dec 2026", name: "Nikhil Desai", phone: "9900112233",
        email: "", className: "Class 10", courseId: "C3",
        guardian: "Mr. Paresh Desai", mode: "Online", demoOnly: true, status: "Contacted"
      },
      {
        id: "ADM1003", date: "23 Dec 2026", name: "Simran Kaur", phone: "9911223344",
        email: "simran@example.com", className: "Class 12 / Dropper", courseId: "C2",
        guardian: "Mr. Gurpreet Kaur", mode: "Offline", demoOnly: false, status: "Converted"
      }
    ],

    mcqQuestions: [
      {
        subject: "Mathematics", question: "What is the value of 2⁵?",
        options: ["16", "32", "25", "64"], answer: 1,
        explanation: "2⁵ = 2 × 2 × 2 × 2 × 2 = 32."
      },
      {
        subject: "Physics", question: "What is the SI unit of force?",
        options: ["Joule", "Watt", "Newton", "Pascal"], answer: 2,
        explanation: "Force is measured in Newton (N), where 1 N = 1 kg·m/s²."
      },
      {
        subject: "Chemistry", question: "What is the chemical symbol for sodium?",
        options: ["S", "So", "Na", "N"], answer: 2,
        explanation: "Sodium comes from the Latin word 'Natrium', so its symbol is Na."
      },
      {
        subject: "Mathematics", question: "If x + 5 = 12, what is x?",
        options: ["5", "7", "17", "6"], answer: 1,
        explanation: "Subtract 5 from both sides: x = 12 − 5 = 7."
      },
      {
        subject: "Biology", question: "Which organelle is known as the powerhouse of the cell?",
        options: ["Ribosome", "Golgi body", "Mitochondria", "Nucleus"], answer: 2,
        explanation: "Mitochondria produce ATP, the energy currency of the cell."
      },
      {
        subject: "Physics", question: "Light travels fastest in which medium?",
        options: ["Water", "Glass", "Air", "Vacuum"], answer: 3,
        explanation: "Light travels fastest in vacuum at about 3 × 10⁸ m/s."
      },
      {
        subject: "Chemistry", question: "Which acid is found in lemon juice?",
        options: ["Acetic acid", "Citric acid", "Hydrochloric acid", "Sulphuric acid"], answer: 1,
        explanation: "Lemon juice contains citric acid, which gives it a sour taste."
      },
      {
        subject: "Reasoning", question: "Find the next number: 3, 6, 12, 24, ?",
        options: ["36", "42", "48", "50"], answer: 2,
        explanation: "Each term doubles: 24 × 2 = 48."
      }
    ],

    leaderboard: [
      { name: "Riya S.", score: 100 },
      { name: "Mohan P.", score: 100 },
      { name: "Kavya A.", score: 80 },
      { name: "Tanvi B.", score: 80 },
      { name: "Aditya R.", score: 60 },
      { name: "Kabir S.", score: 60 },
      { name: "Rohan M.", score: 40 }
    ],

    themePresets: ["#2563eb", "#7c3aed", "#059669", "#dc2626", "#ea580c", "#0f766e", "#0891b2", "#be123c"]
  };
})();
