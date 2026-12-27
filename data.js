/* =========================================================
   data.js — ALL DUMMY DATA FOR THE DEMO
   script.js copies these defaults into localStorage on first
   visit. Nothing here is real student or institute data.
   ========================================================= */

(function () {
  "use strict";

  var CLASS_DATES = ["10 Nov", "12 Nov", "14 Nov", "17 Nov", "19 Nov", "21 Nov", "24 Nov", "26 Nov", "28 Nov", "01 Dec", "03 Dec", "05 Dec"];

  function makeAttendance(pattern) {
    return pattern.replace(/\s+/g, "").split("").map(function (ch, i) {
      return { date: CLASS_DATES[i % CLASS_DATES.length], status: ch === "A" ? "Absent" : "Present" };
    });
  }
  function makeMarks(scores) {
    var subjects = ["Mathematics", "Physics", "Chemistry", "English"];
    var tests = ["Unit Test 1", "Unit Test 2", "Half Yearly", "Mock Test"];
    return subjects.map(function (subject, i) {
      return { test: tests[i], subject: subject, score: scores[i], total: 100, date: ["18 Nov", "25 Nov", "02 Dec", "09 Dec"][i] };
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
      { value: "500+", label: "Students Taught", emoji: "🎓" },
      { value: "98%", label: "Board Selections", emoji: "🏆" },
      { value: "12 Yrs", label: "Teaching Experience", emoji: "📚" },
      { value: "1:20", label: "Student–Teacher Ratio", emoji: "👩‍🏫" }
    ],

    features: [
      { icon: "👥", title: "Small Batches", text: "Maximum 20 students per class so every child gets personal attention.", accent: "#2563eb", bg: "#dbeafe" },
      { icon: "🎯", title: "Expert Faculty", text: "Subject specialists with 10+ years of board and competitive exam experience.", accent: "#7c3aed", bg: "#ede9fe" },
      { icon: "📝", title: "Weekly Tests", text: "Regular unit tests, mock papers, instant ranking and error analysis.", accent: "#059669", bg: "#dcfce7" },
      { icon: "📖", title: "Printed Notes", text: "Chapter-wise notes, formula sheets and previous-year question banks.", accent: "#d97706", bg: "#fef3c7" },
      { icon: "❓", title: "Doubt Clearing", text: "Dedicated doubt sessions every week — no question left unanswered.", accent: "#e11d48", bg: "#ffe4e6" },
      { icon: "💻", title: "Online + Offline", text: "Attend in the classroom or join live from home with recorded backups.", accent: "#0284c7", bg: "#e0f2fe" },
      { icon: "📊", title: "Parent Updates", text: "Monthly progress reports, attendance alerts and parent–teacher meetings.", accent: "#0d9488", bg: "#ccfbf1" },
      { icon: "🏅", title: "Scholarship Tests", text: "Monthly merit tests with fee waivers up to 100% for deserving students.", accent: "#ea580c", bg: "#ffedd5" }
    ],

    gallery: [
      { image: "assets/classroom.svg", title: "Smart Classrooms", text: "Air-conditioned rooms with digital boards and comfortable seating." },
      { image: "assets/library.svg", title: "Reading & Study Library", text: "Quiet study space with reference books, previous papers and journals." },
      { image: "assets/lab.svg", title: "Science Demonstration Lab", text: "Hands-on physics and chemistry demonstrations for better clarity." },
      { image: "assets/online.svg", title: "Live Online Classes", text: "Interactive live streams with recordings and digital notes." },
      { image: "assets/counselling.svg", title: "Mentorship & Counselling", text: "One-to-one guidance for study planning, exam stress and career choices." },
      { image: "assets/exam.svg", title: "Test & Analysis Hall", text: "Exam-style test hall with detailed scorecards and rank tracking." }
    ],

    serviceGroups: [
      {
        icon: "📚", title: "Academics & Courses", accent: "#2563eb",
        items: ["Class 8–10 Foundation", "Class 11–12 Board Prep", "JEE Main & Advanced", "NEET Biology & Chemistry", "Crash & Revision Batches", "Summer & Winter Camps"]
      },
      {
        icon: "🧠", title: "Study Support", accent: "#7c3aed",
        items: ["Printed Chapter Notes", "Formula & Revision Sheets", "Previous-Year Papers", "Weekly Unit Tests", "Full Syllabus Mock Tests", "Recorded Class Backups"]
      },
      {
        icon: "💬", title: "Student & Parent Care", accent: "#059669",
        items: ["Doubt-Clearing Sessions", "One-to-One Mentoring", "Monthly Progress Reports", "Attendance SMS / WhatsApp", "Parent–Teacher Meetings", "Career & Stream Guidance"]
      },
      {
        icon: "🏫", title: "Campus & Convenience", accent: "#d97706",
        items: ["Smart Classrooms", "Library & Reading Room", "Science Demo Lab", "Transport Routes", "Hostel Tie-ups", "Safe CCTV Campus"]
      },
      {
        icon: "💰", title: "Admissions & Fees", accent: "#e11d48",
        items: ["Free Demo Classes", "Scholarship Entrance Test", "Merit Fee Waivers", "Easy Installment Plans", "Sibling Discount", "Transparent Fee Receipts"]
      },
      {
        icon: "🎓", title: "Results & Beyond", accent: "#0284c7",
        items: ["Board Result Tracking", "Topper Interviews", "Exam Strategy Workshops", "College Admission Advice", "Alumni Support Network", "Personality Development"]
      }
    ],

    steps: [
      { num: "1", accent: "#2563eb", title: "Fill the Form", text: "Share your class, course and contact details online or at the front desk." },
      { num: "2", accent: "#7c3aed", title: "Attend a Free Demo", text: "Experience a real class with our faculty and meet the mentors." },
      { num: "3", accent: "#059669", title: "Scholarship Test", text: "Optional merit test to unlock up to 100% fee waiver." },
      { num: "4", accent: "#d97706", title: "Join & Get Access", text: "Pick your batch, collect notes and log in to the Student Portal." }
    ],

    faqs: [
      { q: "Can my child attend a free demo class first?", a: "Yes. Click 'Book Free Demo Class' anywhere on this site and fill the short form. Our counsellor will call to confirm the batch and time." },
      { q: "How many students are there in one batch?", a: "We keep batches small — usually 15 to 20 students — so the teacher can give individual attention and clear every doubt." },
      { q: "Do you provide printed study notes?", a: "Yes. Every course includes chapter-wise printed notes, formula sheets, sample papers and previous-year question banks. Digital PDFs are also shared." },
      { q: "Are classes available online as well?", a: "Yes. Students can choose Offline (classroom) or Online (live interactive classes). Online students also get recordings and the same test series." },
      { q: "How are parents updated about progress?", a: "Parents receive monthly progress reports, attendance updates on WhatsApp and can book regular parent–teacher meetings." },
      { q: "Is there a scholarship or fee installment option?", a: "Yes. We conduct a monthly scholarship test with fee waivers up to 100%, and fees can be paid in easy installments." },
      { q: "What if a student misses a class?", a: "Recorded backups and class notes are shared, plus we arrange a doubt-clearing session to help the student catch up." },
      { q: "How do I see test marks and fee receipts?", a: "Log in to the Student Portal using your mobile number and password to see attendance, marks, notes, notices and a printable fee receipt." }
    ],

    courses: [
      {
        id: "C1", name: "Class 12 Science Board Mastery", className: "Class 12", fee: 24000,
        duration: "9 Months", timing: "Mon–Sat · 4:00 PM – 7:00 PM", badge: "Best Seller",
        image: "assets/classroom.svg", color: "#2563eb",
        description: "Complete board preparation with concept classes, previous-year papers and weekly tests.",
        syllabus: ["Physics", "Chemistry", "Mathematics", "English", "Weekly Tests", "Doubt Sessions"]
      },
      {
        id: "C2", name: "JEE Main Crash Batch", className: "Class 12 / Dropper", fee: 32000,
        duration: "6 Months", timing: "Mon–Sat · 8:00 AM – 11:00 AM", badge: "New Batch",
        image: "assets/exam.svg", color: "#7c3aed",
        description: "Fast-paced problem solving and full-length mock tests for JEE Main aspirants.",
        syllabus: ["Mechanics", "Electrodynamics", "Organic Chemistry", "Calculus", "Mock Tests", "Rank Analysis"]
      },
      {
        id: "C3", name: "Class 10 Foundation Pro", className: "Class 10", fee: 18000,
        duration: "10 Months", timing: "Mon–Sat · 4:30 PM – 7:00 PM", badge: "Most Popular",
        image: "assets/materials.svg", color: "#059669",
        description: "Strong concepts for Class 10 boards and early preparation for higher classes.",
        syllabus: ["Mathematics", "Science", "Social Science", "English", "Sample Papers", "Revision"]
      },
      {
        id: "C4", name: "NEET Biology & Chemistry", className: "Class 12 / Dropper", fee: 28000,
        duration: "8 Months", timing: "Tue–Sun · 9:00 AM – 12:00 PM", badge: "Limited Seats",
        image: "assets/lab.svg", color: "#e11d48",
        description: "NCERT-focused teaching with diagram drills and daily practice questions.",
        syllabus: ["Botany", "Zoology", "Organic Chemistry", "Physical Chemistry", "NCERT Drills", "Tests"]
      },
      {
        id: "C5", name: "Class 11 Science Core", className: "Class 11", fee: 22000,
        duration: "10 Months", timing: "Mon–Sat · 4:00 PM – 6:30 PM", badge: "Foundation",
        image: "assets/library.svg", color: "#d97706",
        description: "Build a solid base in Class 11 so Class 12 and competitive exams feel easy.",
        syllabus: ["Mechanics", "Thermodynamics", "Chemical Bonding", "Algebra", "Practical Focus", "Tests"]
      },
      {
        id: "C6", name: "Class 9 Foundation Builder", className: "Class 9", fee: 14500,
        duration: "10 Months", timing: "Mon–Fri · 5:00 PM – 7:00 PM", badge: "New",
        image: "assets/online.svg", color: "#0284c7",
        description: "Study habits, clear fundamentals and regular assessment for younger students.",
        syllabus: ["Mathematics", "Science", "English", "Social Science", "Weekly Quiz", "Notes"]
      }
    ],

    toppers: [
      { name: "Riya Sharma", rank: "Rank 1", score: "98.4%", exam: "Class 12 Boards", course: "Science Board Mastery", quote: "Weekly tests made exams feel routine.", avatar: "assets/avatar-1.svg" },
      { name: "Mohan Patel", rank: "Rank 2", score: "99.2 percentile", exam: "JEE Main", course: "JEE Main Crash Batch", quote: "Doubt classes cleared every weak topic.", avatar: "assets/avatar-2.svg" },
      { name: "Kavya Agarwal", rank: "Rank 3", score: "97.8%", exam: "Class 10 Boards", course: "Class 10 Foundation Pro", quote: "Notes were short, clear and complete.", avatar: "assets/avatar-3.svg" },
      { name: "Aditya Rao", rank: "Rank 4", score: "96.6%", exam: "Class 12 Boards", course: "Science Board Mastery", quote: "Small batches meant personal attention.", avatar: "assets/avatar-4.svg" },
      { name: "Sana Khan", rank: "Rank 5", score: "680 / 720", exam: "NEET UG", course: "NEET Biology & Chemistry", quote: "Daily NCERT practice changed everything.", avatar: "assets/avatar-2.svg" },
      { name: "Dev Malhotra", rank: "Rank 6", score: "95.4%", exam: "Class 10 Boards", course: "Class 10 Foundation Pro", quote: "Teachers tracked my progress every week.", avatar: "assets/avatar-1.svg" }
    ],

    reviews: [
      { name: "Mrs. Neha Sharma", role: "Parent of Riya, Class 12", rating: 5, avatar: "assets/avatar-4.svg", text: "The teachers genuinely care about every child. Riya's confidence grew within two months and her board result was excellent." },
      { name: "Mr. Vikram Patel", role: "Parent of Mohan, Dropper", rating: 5, avatar: "assets/avatar-2.svg", text: "Transparent fees, regular tests and honest feedback. The crash batch gave Mohan a clear plan for JEE Main." },
      { name: "Ananya Gupta", role: "Class 10 Student", rating: 5, avatar: "assets/avatar-3.svg", text: "Concepts are explained with simple examples. The printed notes and weekly mock tests helped me a lot." },
      { name: "Mr. Rajesh Agarwal", role: "Parent of Kavya, Class 10", rating: 5, avatar: "assets/avatar-1.svg", text: "Small batch size was the main reason we joined. Kavya never hesitated to ask questions in class." },
      { name: "Sana Khan", role: "NEET Aspirant", rating: 5, avatar: "assets/avatar-2.svg", text: "The NCERT-focused classes and daily practice questions made biology my strongest subject." },
      { name: "Mrs. Pooja Rao", role: "Parent of Aditya, Class 12", rating: 4, avatar: "assets/avatar-4.svg", text: "Very disciplined institute with consistent communication. We always knew how Aditya was performing." }
    ],

    accounts: [
      {
        id: "ACC1001", name: "Aarav Sharma", phone: "9876543210", email: "aarav@example.com",
        password: "demo1234", studentId: "STU1001", className: "Class 12", courseId: "C1",
        guardian: "Mr. Rajesh Sharma", isDemo: true, createdAt: "10 Nov 2026"
      }
    ],

    students: [
      {
        id: "STU1001", name: "Aarav Sharma", phone: "9876543210", email: "aarav@example.com",
        className: "Class 12", courseId: "C1", guardian: "Mr. Rajesh Sharma",
        feeTotal: 24000, feePaid: 18000, dueDate: "15 Jan 2027", joined: "10 Nov 2026",
        attendance: makeAttendance("PPPA PPPP APPA"), marks: makeMarks([88, 84, 91, 82])
      },
      {
        id: "STU1002", name: "Diya Verma", phone: "9811223344", email: "diya@example.com",
        className: "Class 10", courseId: "C3", guardian: "Mrs. Sunita Verma",
        feeTotal: 18000, feePaid: 18000, dueDate: "Paid in full", joined: "12 Nov 2026",
        attendance: makeAttendance("PPPP PAPP PPPP"), marks: makeMarks([92, 89, 94, 90])
      },
      {
        id: "STU1003", name: "Kabir Singh", phone: "9822334455", email: "kabir@example.com",
        className: "Class 12 / Dropper", courseId: "C2", guardian: "Mr. Harpreet Singh",
        feeTotal: 32000, feePaid: 16000, dueDate: "20 Dec 2026", joined: "14 Nov 2026",
        attendance: makeAttendance("PPAA PPPA PAPP"), marks: makeMarks([79, 83, 76, 81])
      },
      {
        id: "STU1004", name: "Meera Nair", phone: "9833445566", email: "meera@example.com",
        className: "Class 12 / Dropper", courseId: "C4", guardian: "Mrs. Kavita Nair",
        feeTotal: 28000, feePaid: 28000, dueDate: "Paid in full", joined: "15 Nov 2026",
        attendance: makeAttendance("PPPP PPPP APPA"), marks: makeMarks([85, 87, 93, 88])
      },
      {
        id: "STU1005", name: "Rohan Mehta", phone: "9844556677", email: "rohan@example.com",
        className: "Class 11", courseId: "C5", guardian: "Mr. Sanjay Mehta",
        feeTotal: 22000, feePaid: 11000, dueDate: "10 Jan 2027", joined: "17 Nov 2026",
        attendance: makeAttendance("PAPP PPPA PPPP"), marks: makeMarks([74, 78, 80, 72])
      },
      {
        id: "STU1006", name: "Ishita Joshi", phone: "9855667788", email: "ishita@example.com",
        className: "Class 9", courseId: "C6", guardian: "Mrs. Anjali Joshi",
        feeTotal: 14500, feePaid: 14500, dueDate: "Paid in full", joined: "19 Nov 2026",
        attendance: makeAttendance("PPPP PPPP PPPP"), marks: makeMarks([90, 86, 88, 92])
      },
      {
        id: "STU1007", name: "Arjun Kapoor", phone: "9866778899", email: "arjun@example.com",
        className: "Class 10", courseId: "C3", guardian: "Mr. Manish Kapoor",
        feeTotal: 18000, feePaid: 9000, dueDate: "05 Jan 2027", joined: "21 Nov 2026",
        attendance: makeAttendance("PPA APPP PAPP"), marks: makeMarks([68, 72, 70, 75])
      },
      {
        id: "STU1008", name: "Tanvi Bansal", phone: "9877889900", email: "tanvi@example.com",
        className: "Class 12", courseId: "C1", guardian: "Mrs. Rekha Bansal",
        feeTotal: 24000, feePaid: 24000, dueDate: "Paid in full", joined: "24 Nov 2026",
        attendance: makeAttendance("PPPP PAPP PPPP"), marks: makeMarks([94, 90, 92, 89])
      }
    ],

    payments: [
      { id: "PAY1", date: "05 Dec 2026", studentId: "STU1001", studentName: "Aarav Sharma", amount: 18000, mode: "UPI", receiptNo: "RCPT-2026-1001" },
      { id: "PAY2", date: "12 Nov 2026", studentId: "STU1002", studentName: "Diya Verma", amount: 18000, mode: "Cash", receiptNo: "RCPT-2026-1002" },
      { id: "PAY3", date: "14 Nov 2026", studentId: "STU1003", studentName: "Kabir Singh", amount: 16000, mode: "Bank Transfer", receiptNo: "RCPT-2026-1003" },
      { id: "PAY4", date: "15 Nov 2026", studentId: "STU1004", studentName: "Meera Nair", amount: 28000, mode: "UPI", receiptNo: "RCPT-2026-1004" },
      { id: "PAY5", date: "17 Nov 2026", studentId: "STU1005", studentName: "Rohan Mehta", amount: 11000, mode: "Cash", receiptNo: "RCPT-2026-1005" },
      { id: "PAY6", date: "19 Nov 2026", studentId: "STU1006", studentName: "Ishita Joshi", amount: 14500, mode: "UPI", receiptNo: "RCPT-2026-1006" },
      { id: "PAY7", date: "21 Nov 2026", studentId: "STU1007", studentName: "Arjun Kapoor", amount: 9000, mode: "Cash", receiptNo: "RCPT-2026-1007" },
      { id: "PAY8", date: "24 Nov 2026", studentId: "STU1008", studentName: "Tanvi Bansal", amount: 24000, mode: "Bank Transfer", receiptNo: "RCPT-2026-1008" }
    ],

    monthlyCollection: [
      { month: "Jul", amount: 18000 },
      { month: "Aug", amount: 24500 },
      { month: "Sep", amount: 32000 },
      { month: "Oct", amount: 28500 },
      { month: "Nov", amount: 41500 },
      { month: "Dec", amount: 38000 }
    ],

    notes: [
      { id: "N1", title: "Quadratic Equations — Formula Sheet", subject: "Mathematics", className: "Class 10", size: "2.4 MB", date: "02 Dec 2026",
        content: "QUADRATIC EQUATIONS — QUICK REVISION\n\n1. Standard form: ax² + bx + c = 0, where a ≠ 0.\n2. Quadratic formula: x = (-b ± √(b² - 4ac)) / 2a\n3. Discriminant D = b² - 4ac:\n   • D > 0 → two distinct real roots\n   • D = 0 → two equal real roots\n   • D < 0 → no real roots\n4. Sum of roots = -b/a ; Product of roots = c/a\n\nPractice: Solve 2x² - 7x + 3 = 0 by both methods.\nAnswer: x = 3 and x = 1/2." },
      { id: "N2", title: "Newton's Laws — Solved Examples", subject: "Physics", className: "Class 12", size: "3.1 MB", date: "28 Nov 2026",
        content: "NEWTON'S LAWS OF MOTION\n\nFirst Law: A body stays at rest or in uniform motion unless an external unbalanced force acts on it.\nSecond Law: F = ma\nThird Law: Every action has an equal and opposite reaction on a different body.\n\nSolved Example: A 5 kg block is pushed with a net force of 20 N. Find acceleration.\na = F/m = 20/5 = 4 m/s².\n\nCommon mistake: Action and reaction never cancel each other because they act on two different bodies." },
      { id: "N3", title: "Chemical Bonding — Key Concepts", subject: "Chemistry", className: "Class 11", size: "2.8 MB", date: "24 Nov 2026",
        content: "CHEMICAL BONDING — STUDY NOTES\n\n• Ionic bond: transfer of electrons (usually metal + non-metal).\n• Covalent bond: sharing of electrons (usually non-metal + non-metal).\n• VSEPR shapes: CH4 tetrahedral, NH3 pyramidal, H2O bent.\n• Hybridisation: sp (linear), sp² (trigonal planar), sp³ (tetrahedral).\n\nTip: Count electron pairs around the central atom first, then decide the shape." },
      { id: "N4", title: "Trigonometry Identities Chart", subject: "Mathematics", className: "Class 12", size: "1.6 MB", date: "21 Nov 2026",
        content: "TRIGONOMETRY — MUST-KNOW IDENTITIES\n\nsin²θ + cos²θ = 1\n1 + tan²θ = sec²θ\n1 + cot²θ = cosec²θ\nsin(A + B) = sinA cosB + cosA sinB\ncos(A + B) = cosA cosB - sinA sinB\nsin 2θ = 2 sinθ cosθ\ncos 2θ = cos²θ - sin²θ" },
      { id: "N5", title: "Biology: Cell Organelles Summary", subject: "Biology", className: "Class 12 / Dropper", size: "4.0 MB", date: "17 Nov 2026",
        content: "CELL ORGANELLES — NCERT SUMMARY\n\n• Mitochondria: ATP production, has its own DNA.\n• Ribosomes: protein synthesis; 70S in prokaryotes, 80S in eukaryotes.\n• Golgi apparatus: packaging and modification of proteins.\n• Lysosomes: digestive enzymes, 'suicide bags' of the cell.\n• Chloroplast: photosynthesis in plant cells.\n\nRemember: Nucleus controls cell activities; cell membrane is selectively permeable." },
      { id: "N6", title: "English Writing Skills — Formats", subject: "English", className: "Class 10", size: "1.2 MB", date: "12 Nov 2026",
        content: "WRITING SKILLS — FORMAT REMINDER\n\nFormal Letter:\nSender's address → Date → Receiver's address → Subject → Salutation → Body → Complimentary close → Name\n\nAnalytical Paragraph:\nIntroduction → Key points with data → Comparison → Conclusion\n\nCheck spelling, punctuation and word limit before submitting." }
    ],

    notices: [
      { id: "NOT1", title: "Unit Test 3 — Schedule", category: "Exam", target: "All", body: "Unit Test 3 for all Class 10 and Class 12 batches will be held on Saturday at 10:00 AM. Please bring your pen and ruler. Syllabus is given in the notes section.", date: "22 Dec 2026" },
      { id: "NOT2", title: "Free Demo Class for New Students", category: "Event", target: "All", body: "A free demo class for Class 9, 10, 11 and 12 will be held this Saturday at 11:00 AM. Parents are welcome to attend.", date: "19 Dec 2026" },
      { id: "NOT3", title: "Winter Break Timings", category: "Holiday", target: "All", body: "From 28 Dec to 02 Jan, classes will run from 9:00 AM to 12:30 PM. Regular timings resume on 04 Jan.", date: "15 Dec 2026" }
    ],

    admissions: [
      { id: "ADM1001", date: "20 Dec 2026", name: "Priya Kumari", phone: "9899001122", email: "priya@example.com", className: "Class 11", courseId: "C5", guardian: "Mrs. Savita Kumari", mode: "Offline", timing: "Evening (4 PM – 7 PM)", school: "", demoOnly: false, status: "New" },
      { id: "ADM1002", date: "21 Dec 2026", name: "Nikhil Desai", phone: "9900112233", email: "", className: "Class 10", courseId: "C3", guardian: "Mr. Paresh Desai", mode: "Online", timing: "Afternoon (12 PM – 3 PM)", school: "", demoOnly: true, status: "Contacted" },
      { id: "ADM1003", date: "23 Dec 2026", name: "Simran Kaur", phone: "9911223344", email: "simran@example.com", className: "Class 12 / Dropper", courseId: "C2", guardian: "Mr. Gurpreet Kaur", mode: "Offline", timing: "Morning (8 AM – 11 AM)", school: "", demoOnly: false, status: "Converted" }
    ],

    mcqQuestions: [
      { subject: "Mathematics", question: "What is the value of 2⁵?", options: ["16", "32", "25", "64"], answer: 1, explanation: "2⁵ = 2 × 2 × 2 × 2 × 2 = 32." },
      { subject: "Physics", question: "What is the SI unit of force?", options: ["Joule", "Watt", "Newton", "Pascal"], answer: 2, explanation: "Force is measured in Newton (N), where 1 N = 1 kg·m/s²." },
      { subject: "Chemistry", question: "What is the chemical symbol for sodium?", options: ["S", "So", "Na", "N"], answer: 2, explanation: "Sodium comes from the Latin word 'Natrium', so its symbol is Na." },
      { subject: "Mathematics", question: "If x + 5 = 12, what is x?", options: ["5", "7", "17", "6"], answer: 1, explanation: "Subtract 5 from both sides: x = 12 − 5 = 7." },
      { subject: "Biology", question: "Which organelle is known as the powerhouse of the cell?", options: ["Ribosome", "Golgi body", "Mitochondria", "Nucleus"], answer: 2, explanation: "Mitochondria produce ATP, the energy currency of the cell." },
      { subject: "Physics", question: "Light travels fastest in which medium?", options: ["Water", "Glass", "Air", "Vacuum"], answer: 3, explanation: "Light travels fastest in vacuum at about 3 × 10⁸ m/s." },
      { subject: "Chemistry", question: "Which acid is found in lemon juice?", options: ["Acetic acid", "Citric acid", "Hydrochloric acid", "Sulphuric acid"], answer: 1, explanation: "Lemon juice contains citric acid, which gives it a sour taste." },
      { subject: "Reasoning", question: "Find the next number: 3, 6, 12, 24, ?", options: ["36", "42", "48", "50"], answer: 2, explanation: "Each term doubles: 24 × 2 = 48." },
      { subject: "Mathematics", question: "What is the sum of angles of a triangle?", options: ["90°", "180°", "270°", "360°"], answer: 1, explanation: "The interior angles of any triangle always add up to 180°." },
      { subject: "Physics", question: "Which instrument measures electric current?", options: ["Voltmeter", "Ammeter", "Thermometer", "Barometer"], answer: 1, explanation: "An ammeter measures electric current in amperes." }
    ],

    leaderboard: [
      { name: "Riya S.", score: 100 }, { name: "Mohan P.", score: 100 },
      { name: "Kavya A.", score: 80 }, { name: "Tanvi B.", score: 80 },
      { name: "Aditya R.", score: 60 }, { name: "Kabir S.", score: 60 },
      { name: "Rohan M.", score: 40 }
    ],

    themePresets: ["#2563eb", "#7c3aed", "#059669", "#dc2626", "#ea580c", "#0f766e", "#0891b2", "#be123c"],

    batches: [
      { id: "B1", name: "Class 12 Board Morning", exam: "Class 12 Boards (Science)", timing: "Mon-Sat 7:00 AM - 9:30 AM", startDate: "10 Apr 2026", duration: "9 Months", fee: 24000, seatsTotal: 30, seatsLeft: 6, teacher: "Dr. Amit Verma", status: "Open" },
      { id: "B2", name: "JEE Main Crash Batch", exam: "JEE Main", timing: "Mon-Sat 8:00 AM - 11:00 AM", startDate: "15 Apr 2026", duration: "6 Months", fee: 32000, seatsTotal: 25, seatsLeft: 4, teacher: "Er. Neha Singh", status: "Filling Fast" },
      { id: "B3", name: "Class 10 Foundation Evening", exam: "Class 10 Boards", timing: "Mon-Sat 4:30 PM - 7:00 PM", startDate: "05 Apr 2026", duration: "10 Months", fee: 18000, seatsTotal: 35, seatsLeft: 11, teacher: "Mr. Rahul Mehta", status: "Open" },
      { id: "B4", name: "NEET Target Batch", exam: "NEET UG", timing: "Tue-Sun 9:00 AM - 12:00 PM", startDate: "20 Apr 2026", duration: "8 Months", fee: 28000, seatsTotal: 30, seatsLeft: 8, teacher: "Dr. Sana Khan", status: "Open" },
      { id: "B5", name: "Class 9 Foundation", exam: "Class 9 Foundation", timing: "Mon-Fri 5:00 PM - 7:00 PM", startDate: "08 Apr 2026", duration: "10 Months", fee: 14500, seatsTotal: 30, seatsLeft: 14, teacher: "Ms. Pooja Sharma", status: "Open" }
    ],

    teachers: [
      { id: "T1", name: "Dr. Amit Verma", subject: "Physics", qualification: "Ph.D. Physics, DU", experience: "12+ Years", photo: "assets/avatar-2.svg", note: "Board and JEE specialist with concept-first teaching." },
      { id: "T2", name: "Er. Neha Singh", subject: "Mathematics", qualification: "B.Tech (IIT), M.Sc. Maths", experience: "8+ Years", photo: "assets/avatar-4.svg", note: "Makes tough problems easy with short tricks." },
      { id: "T3", name: "Dr. Sana Khan", subject: "Biology / Chemistry", qualification: "MBBS, NEET Mentor", experience: "10+ Years", photo: "assets/avatar-3.svg", note: "NCERT-focused teaching for NEET and boards." },
      { id: "T4", name: "Mr. Rahul Mehta", subject: "English and SST", qualification: "M.A., B.Ed.", experience: "9+ Years", photo: "assets/avatar-1.svg", note: "Builds strong writing and answer presentation skills." }
    ],

    tests: [
      { id: "TEST1", title: "Weekly Mock Test - Science", className: "Class 10-12", questions: 5, duration: "2 Min", status: "Live", type: "MCQ" },
      { id: "TEST2", title: "JEE Maths Practice Test", className: "Class 12 / Dropper", questions: 10, duration: "10 Min", status: "Upcoming", type: "MCQ" },
      { id: "TEST3", title: "NEET Biology Chapter Test", className: "NEET Batch", questions: 10, duration: "10 Min", status: "Upcoming", type: "MCQ" }
    ],

    materials: [
      { id: "M1", title: "Class 10 Maths Notes (PDF)", type: "Notes PDF", subject: "Mathematics", className: "Class 10", file: "Sample PDF (demo)" },
      { id: "M2", title: "Physics Previous Year Papers", type: "Previous Year Paper", subject: "Physics", className: "Class 12", file: "Sample PDF (demo)" },
      { id: "M3", title: "Chemistry Recorded Lecture - Bonding", type: "Recorded Lecture", subject: "Chemistry", className: "Class 11", file: "Video link (demo)" },
      { id: "M4", title: "NEET Biology Quick Revision Notes", type: "Notes PDF", subject: "Biology", className: "NEET Batch", file: "Sample PDF (demo)" }
    ],

    timetable: [
      { day: "Monday", time: "4:00 PM - 5:30 PM", subject: "Physics", teacher: "Dr. Amit Verma" },
      { day: "Tuesday", time: "4:00 PM - 5:30 PM", subject: "Chemistry", teacher: "Dr. Sana Khan" },
      { day: "Wednesday", time: "4:00 PM - 5:30 PM", subject: "Mathematics", teacher: "Er. Neha Singh" },
      { day: "Thursday", time: "4:00 PM - 5:30 PM", subject: "English", teacher: "Mr. Rahul Mehta" },
      { day: "Friday", time: "4:00 PM - 6:00 PM", subject: "Mock Test / Doubts", teacher: "All Faculty" }
    ]
  };
})();
