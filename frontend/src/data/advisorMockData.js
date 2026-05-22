// src/data/advisorMockData.js
// All advisor-side mock data. Merge into or import alongside your existing mockData.js.

// ── Advisor profile ──────────────────────────────────────────
export const advisorProfile = {
    id: "ADV-001",
    name: "Dr. Emeka Nwosu",
    department: "Computer Science",
    email: "e.nwosu@unilag.edu.ng",
    office: "Block C, Room 214",
    maxStudents: 20,
};

// ── Students under this advisor ──────────────────────────────
export const advisorStudents = [
    {
        id: "STU-2024-0042",
        name: "Amara Okafor",
        matricNumber: "CSC/2021/045",
        level: "300L",
        programme: "B.Sc. Computer Science",
        email: "amara.okafor@gmail.com",
        phone: "+234 801 234 5678",
        currentCGPA: 3.12,
        predictedCGPA: 2.85,
        riskLevel: "MEDIUM",
        lastActive: "2 days ago",
        status: "active",
        openAlerts: 2,
        flagged: false,
    },
    {
        id: "STU-2024-0043",
        name: "Chidi Eze",
        matricNumber: "CSC/2021/051",
        level: "300L",
        programme: "B.Sc. Computer Science",
        email: "chidi.eze@gmail.com",
        phone: "+234 802 345 6789",
        currentCGPA: 2.4,
        predictedCGPA: 2.1,
        riskLevel: "HIGH",
        lastActive: "1 day ago",
        status: "active",
        openAlerts: 4,
        flagged: true,
    },
    {
        id: "STU-2024-0044",
        name: "Ngozi Adeyemi",
        matricNumber: "CSC/2021/033",
        level: "300L",
        programme: "B.Sc. Computer Science",
        email: "ngozi.adeyemi@gmail.com",
        phone: "+234 803 456 7890",
        currentCGPA: 4.1,
        predictedCGPA: 4.3,
        riskLevel: "LOW",
        lastActive: "Today",
        status: "active",
        openAlerts: 0,
        flagged: false,
    },
];

// ── Per-student detailed data (keyed by student id) ──────────

// Course performance
export const studentCoursePerformance = {
    "STU-2024-0042": {
        currentSemester: "300L — First Semester (2023/2024)",
        courses: [
            { code: "CSC 311", title: "Design & Analysis of Algorithms", units: 3, score: 52, grade: "C", failRisk: 72, attendance: 60 },
            { code: "MTH 305", title: "Linear Algebra II", units: 3, score: 55, grade: "C", failRisk: 58, attendance: 67 },
            { code: "CSC 315", title: "Computer Networks", units: 3, score: 68, grade: "B", failRisk: 31, attendance: 87 },
            { code: "CSC 321", title: "Software Engineering", units: 3, score: 74, grade: "A", failRisk: 18, attendance: 93 },
            { code: "CSC 317", title: "Database Management", units: 3, score: 77, grade: "A", failRisk: 12, attendance: 90 },
        ],
        shapFactors: [
            { label: "Low assignment completion", impact: -0.32, positive: false },
            { label: "Low attendance rate", impact: -0.25, positive: false },
            { label: "Heavy course load", impact: -0.18, positive: false },
            { label: "Strong quiz performance", impact: +0.14, positive: true },
            { label: "Active forum participation", impact: +0.09, positive: true },
        ],
    },
};

// Attendance monitoring
export const studentAttendance = {
    "STU-2024-0042": [
        { code: "CSC 311", title: "Design & Analysis of Algorithms", attended: 18, total: 30, percentage: 60 },
        { code: "MTH 305", title: "Linear Algebra II", attended: 20, total: 30, percentage: 67 },
        { code: "CSC 315", title: "Computer Networks", attended: 26, total: 30, percentage: 87 },
        { code: "CSC 321", title: "Software Engineering", attended: 28, total: 30, percentage: 93 },
        { code: "CSC 317", title: "Database Management", attended: 27, total: 30, percentage: 90 },
    ],
};

// Advisor notes
export const advisorNotes = {
    "STU-2024-0042": [
        {
            id: "NOTE-001",
            text: "Student struggling with algorithm complexity proofs. Recommended extra tutorial sessions.",
            tag: "academic",
            createdAt: "2024-03-10T10:30:00Z",
            author: "Dr. Emeka Nwosu",
        },
        {
            id: "NOTE-002",
            text: "Meeting held to discuss course load reduction. Student agreed to drop one elective next semester.",
            tag: "meeting",
            createdAt: "2024-02-20T14:00:00Z",
            author: "Dr. Emeka Nwosu",
        },
        {
            id: "NOTE-003",
            text: "Attendance below 70% in two courses. Formal warning issued.",
            tag: "warning",
            createdAt: "2024-01-15T09:00:00Z",
            author: "Dr. Emeka Nwosu",
        },
    ],
};

// Degree progress
export const studentDegreeProgress = {
    "STU-2024-0042": {
        totalRequired: 120,
        earned: 72,
        inProgress: 15,
        programme: "B.Sc. Computer Science",
        expectedGraduation: "2025",
        categories: [
            {
                name: "Core CS Courses",
                required: 60,
                completed: 42,
                courses: [
                    { code: "CSC 101", title: "Intro to Computing", units: 3, status: "completed", grade: "A" },
                    { code: "CSC 102", title: "Problem Solving", units: 3, status: "completed", grade: "A" },
                    { code: "CSC 201", title: "Data Structures", units: 3, status: "completed", grade: "A" },
                    { code: "CSC 202", title: "Object-Oriented Programming", units: 3, status: "completed", grade: "A" },
                    { code: "CSC 203", title: "Digital Logic Design", units: 3, status: "completed", grade: "B" },
                    { code: "CSC 204", title: "Computer Organisation", units: 3, status: "completed", grade: "B" },
                    { code: "CSC 205", title: "Discrete Mathematics", units: 3, status: "completed", grade: "A" },
                    { code: "CSC 206", title: "Theory of Computation", units: 3, status: "completed", grade: "B" },
                    { code: "CSC 311", title: "Design & Analysis of Algorithms", units: 3, status: "in-progress", grade: null },
                    { code: "CSC 315", title: "Computer Networks", units: 3, status: "in-progress", grade: null },
                    { code: "CSC 317", title: "Database Management", units: 3, status: "in-progress", grade: null },
                    { code: "CSC 321", title: "Software Engineering", units: 3, status: "in-progress", grade: null },
                    { code: "CSC 401", title: "Artificial Intelligence", units: 3, status: "not-started", grade: null },
                    { code: "CSC 411", title: "Computer Graphics", units: 3, status: "not-started", grade: null },
                    { code: "CSC 421", title: "Final Year Project", units: 6, status: "not-started", grade: null },
                    { code: "CSC 415", title: "Distributed Systems", units: 3, status: "not-started", grade: null },
                    { code: "CSC 417", title: "Information Security", units: 3, status: "not-started", grade: null },
                    { code: "CSC 419", title: "Mobile Computing", units: 3, status: "not-started", grade: null },
                ],
            },
            {
                name: "Mathematics",
                required: 21,
                completed: 18,
                courses: [
                    { code: "MTH 101", title: "Calculus I", units: 3, status: "completed", grade: "B" },
                    { code: "MTH 102", title: "Calculus II", units: 3, status: "completed", grade: "B" },
                    { code: "MTH 201", title: "Linear Algebra I", units: 3, status: "completed", grade: "C" },
                    { code: "MTH 202", title: "Numerical Methods", units: 3, status: "completed", grade: "C" },
                    { code: "MTH 305", title: "Linear Algebra II", units: 3, status: "in-progress", grade: null },
                    { code: "STA 101", title: "Statistics I", units: 3, status: "completed", grade: "B" },
                    { code: "STA 202", title: "Prob. & Statistics", units: 3, status: "completed", grade: "A" },
                ],
            },
            {
                name: "General Studies",
                required: 12,
                completed: 12,
                courses: [
                    { code: "ENG 101", title: "Communication Skills", units: 2, status: "completed", grade: "A" },
                    { code: "GNS 101", title: "Use of English", units: 2, status: "completed", grade: "C" },
                    { code: "GNS 102", title: "History & Philosophy", units: 2, status: "completed", grade: "A" },
                    { code: "ELE 201", title: "Circuit Theory", units: 2, status: "completed", grade: "D" },
                    { code: "PHY 101", title: "General Physics I", units: 2, status: "completed", grade: "A" },
                    { code: "PHY 102", title: "General Physics II", units: 2, status: "completed", grade: "C" },
                ],
            },
            {
                name: "Electives",
                required: 27,
                completed: 0,
                courses: [
                    { code: "CSC 313", title: "Web Engineering", units: 3, status: "enrolled", grade: null },
                    { code: "CSC 319", title: "Human-Computer Interaction", units: 3, status: "not-started", grade: null },
                    { code: "CSC 323", title: "Cloud Computing", units: 3, status: "not-started", grade: null },
                    { code: "CSC 325", title: "Machine Learning", units: 3, status: "not-started", grade: null },
                    { code: "CSC 327", title: "Blockchain Technology", units: 3, status: "not-started", grade: null },
                    { code: "CSC 329", title: "IoT Systems", units: 3, status: "not-started", grade: null },
                    { code: "CSC 331", title: "Game Development", units: 3, status: "not-started", grade: null },
                    { code: "CSC 333", title: "Data Science", units: 3, status: "not-started", grade: null },
                    { code: "CSC 335", title: "Robotics", units: 3, status: "not-started", grade: null },
                ],
            },
        ],
    },
};

// Workload management — compulsory + elective courses
export const studentWorkload = {
    "STU-2024-0042": {
        maxUnitsPerSemester: 24,
        currentSemester: "300L — First Semester (2023/2024)",
        compulsory: [
            { code: "CSC 311", title: "Design & Analysis of Algorithms", units: 3, enrolled: true, canDrop: false },
            { code: "MTH 305", title: "Linear Algebra II", units: 3, enrolled: true, canDrop: false },
            { code: "CSC 315", title: "Computer Networks", units: 3, enrolled: true, canDrop: false },
            { code: "CSC 321", title: "Software Engineering", units: 3, enrolled: true, canDrop: false },
            { code: "CSC 317", title: "Database Management", units: 3, enrolled: true, canDrop: false },
        ],
        electives: [
            { code: "CSC 313", title: "Web Engineering", units: 3, enrolled: true, semester: "300/1" },
            { code: "CSC 319", title: "Human-Computer Interaction", units: 3, enrolled: false, semester: "300/1" },
            { code: "CSC 323", title: "Cloud Computing", units: 3, enrolled: false, semester: "300/1" },
            { code: "CSC 325", title: "Machine Learning", units: 3, enrolled: false, semester: "300/1" },
            { code: "CSC 327", title: "Blockchain Technology", units: 3, enrolled: false, semester: "300/2" },
            { code: "CSC 329", title: "IoT Systems", units: 3, enrolled: false, semester: "300/2" },
        ],
    },
};

// Student alerts
export const studentAlerts = {
    "STU-2024-0042": [
        { id: "ALT-001", type: "warning", message: "Assignment completion rate dropped to 55% this week.", date: "2024-03-12", resolved: false },
        { id: "ALT-002", type: "danger", message: "Attendance in CSC 311 is below the 70% threshold.", date: "2024-03-10", resolved: false },
        { id: "ALT-003", type: "info", message: "Student requested a meeting via the portal.", date: "2024-03-08", resolved: true },
    ],
};

// Meeting history (for Schedule Meeting modal)
export const studentMeetings = {
    "STU-2024-0042": [
        { id: "MTG-001", date: "2024-02-20", time: "14:00", mode: "In-person", summary: "Discussed course load and attendance issues.", status: "completed" },
        { id: "MTG-002", date: "2024-01-10", time: "10:00", mode: "Virtual", summary: "Mid-semester check-in.", status: "completed" },
    ],
};

// Aggregate report data (used by /advisor/reports)
export const advisorReportData = {
    totalStudents: advisorStudents.length,
    atRisk: advisorStudents.filter((s) => s.riskLevel === "HIGH").length,
    avgCGPA: (advisorStudents.reduce((a, s) => a + s.currentCGPA, 0) / advisorStudents.length).toFixed(2),
    flagged: advisorStudents.filter((s) => s.flagged).length,
    cgpaDistribution: [
        { range: "4.5 – 5.0", count: 0, label: "First Class" },
        { range: "3.5 – 4.4", count: 1, label: "2nd Upper" },
        { range: "2.4 – 3.4", count: 1, label: "2nd Lower" },
        { range: "1.5 – 2.3", count: 1, label: "Third Class" },
        { range: "0.0 – 1.4", count: 0, label: "Fail" },
    ],
    riskBreakdown: { LOW: 1, MEDIUM: 1, HIGH: 1 },
};

// ─────────────────────────────────────────────────────────────
// ADD THESE THREE EXPORTS TO src/data/advisorMockData.js
// They replace the three empty objects already in that file.
// ─────────────────────────────────────────────────────────────


// ── advisorAlerts ─────────────────────────────────────────────
// Flat array — each item carries a studentId field so you can
// filter per student:  advisorAlerts.filter(a => a.studentId === id)

export const advisorAlerts = [

    // ── Amara Okafor (STU-2024-0042) ──
    {
        id: 'ALT-001',
        studentId: 'STU-2024-0042',
        type: 'warning',
        message: 'Assignment completion rate dropped to 55% this week.',
        date: '2024-03-12',
        resolved: false,
    },
    {
        id: 'ALT-002',
        studentId: 'STU-2024-0042',
        type: 'danger',
        message: 'Attendance in CSC 311 is below the 70% minimum threshold.',
        date: '2024-03-10',
        resolved: false,
    },
    {
        id: 'ALT-003',
        studentId: 'STU-2024-0042',
        type: 'info',
        message: 'Student requested a meeting via the portal.',
        date: '2024-03-08',
        resolved: true,
    },

    // ── Chidi Eze (STU-2024-0043) ──
    {
        id: 'ALT-004',
        studentId: 'STU-2024-0043',
        type: 'danger',
        message: 'CGPA has dropped below 2.5 — academic probation threshold approaching.',
        date: '2024-03-13',
        resolved: false,
    },
    {
        id: 'ALT-005',
        studentId: 'STU-2024-0043',
        type: 'danger',
        message: 'Missed three consecutive lectures in MTH 305.',
        date: '2024-03-11',
        resolved: false,
    },
    {
        id: 'ALT-006',
        studentId: 'STU-2024-0043',
        type: 'warning',
        message: 'Two assignments submitted late this month.',
        date: '2024-03-09',
        resolved: false,
    },
    {
        id: 'ALT-007',
        studentId: 'STU-2024-0043',
        type: 'info',
        message: 'Predicted CGPA decline of 0.30 points flagged by ML model.',
        date: '2024-03-06',
        resolved: true,
    },

    // ── Ngozi Adeyemi (STU-2024-0044) ──
    {
        id: 'ALT-008',
        studentId: 'STU-2024-0044',
        type: 'info',
        message: 'Student is on track for First Class — predicted CGPA 4.3.',
        date: '2024-03-12',
        resolved: false,
    },
    {
        id: 'ALT-009',
        studentId: 'STU-2024-0044',
        type: 'info',
        message: 'All assignments submitted on time this semester.',
        date: '2024-03-01',
        resolved: true,
    },
]


// ── coursePredictions ─────────────────────────────────────────
// Flat array — matches the shape already in your codebase.
// These represent Amara Okafor's current semester courses.
// If you need per-student predictions later, key them by studentId
// the same way studentCoursePerformance is structured.

// ─────────────────────────────────────────────────────────────
// Replace the existing coursePredictions and predictionExplanations
// exports in src/data/advisorMockData.js with these two.
//
// Both follow the same flat array pattern as advisorAlerts:
//   - One object per item
//   - studentId field on every object for filtering
//
// Usage examples:
//   coursePredictions.filter(c => c.studentId === id)
//   predictionExplanations.filter(e => e.studentId === id)
// ─────────────────────────────────────────────────────────────


// ── coursePredictions ─────────────────────────────────────────

export const coursePredictions = [

    // ── Amara Okafor (STU-2024-0042) ──
    {
        id: 'CP-001',
        studentId: 'STU-2024-0042',
        course: 'Design & Analysis of Algorithms',
        code: 'CSC 311',
        failureProbability: 0.72,
        credits: 3,
    },
    {
        id: 'CP-002',
        studentId: 'STU-2024-0042',
        course: 'Linear Algebra',
        code: 'MTH 305',
        failureProbability: 0.58,
        credits: 3,
    },
    {
        id: 'CP-003',
        studentId: 'STU-2024-0042',
        course: 'Computer Networks',
        code: 'CSC 315',
        failureProbability: 0.31,
        credits: 3,
    },
    {
        id: 'CP-004',
        studentId: 'STU-2024-0042',
        course: 'Software Engineering',
        code: 'CSC 321',
        failureProbability: 0.18,
        credits: 3,
    },
    {
        id: 'CP-005',
        studentId: 'STU-2024-0042',
        course: 'Database Management',
        code: 'CSC 317',
        failureProbability: 0.12,
        credits: 3,
    },

    // ── Chidi Eze (STU-2024-0043) ──
    {
        id: 'CP-006',
        studentId: 'STU-2024-0043',
        course: 'Design & Analysis of Algorithms',
        code: 'CSC 311',
        failureProbability: 0.85,
        credits: 3,
    },
    {
        id: 'CP-007',
        studentId: 'STU-2024-0043',
        course: 'Linear Algebra',
        code: 'MTH 305',
        failureProbability: 0.76,
        credits: 3,
    },
    {
        id: 'CP-008',
        studentId: 'STU-2024-0043',
        course: 'Computer Networks',
        code: 'CSC 315',
        failureProbability: 0.62,
        credits: 3,
    },
    {
        id: 'CP-009',
        studentId: 'STU-2024-0043',
        course: 'Software Engineering',
        code: 'CSC 321',
        failureProbability: 0.44,
        credits: 3,
    },
    {
        id: 'CP-010',
        studentId: 'STU-2024-0043',
        course: 'Database Management',
        code: 'CSC 317',
        failureProbability: 0.38,
        credits: 3,
    },

    // ── Ngozi Adeyemi (STU-2024-0044) ──
    {
        id: 'CP-011',
        studentId: 'STU-2024-0044',
        course: 'Design & Analysis of Algorithms',
        code: 'CSC 311',
        failureProbability: 0.10,
        credits: 3,
    },
    {
        id: 'CP-012',
        studentId: 'STU-2024-0044',
        course: 'Linear Algebra',
        code: 'MTH 305',
        failureProbability: 0.08,
        credits: 3,
    },
    {
        id: 'CP-013',
        studentId: 'STU-2024-0044',
        course: 'Computer Networks',
        code: 'CSC 315',
        failureProbability: 0.14,
        credits: 3,
    },
    {
        id: 'CP-014',
        studentId: 'STU-2024-0044',
        course: 'Software Engineering',
        code: 'CSC 321',
        failureProbability: 0.06,
        credits: 3,
    },
    {
        id: 'CP-015',
        studentId: 'STU-2024-0044',
        course: 'Database Management',
        code: 'CSC 317',
        failureProbability: 0.09,
        credits: 3,
    },
]


// ── predictionExplanations ────────────────────────────────────

export const predictionExplanations = [

    // ── Amara Okafor (STU-2024-0042) ──
    {
        id: 'PE-001',
        studentId: 'STU-2024-0042',
        label: 'Low assignment completion',
        impact: -0.32,
        positive: false,
    },
    {
        id: 'PE-002',
        studentId: 'STU-2024-0042',
        label: 'Low attendance rate',
        impact: -0.25,
        positive: false,
    },
    {
        id: 'PE-003',
        studentId: 'STU-2024-0042',
        label: 'Heavy course load',
        impact: -0.18,
        positive: false,
    },
    {
        id: 'PE-004',
        studentId: 'STU-2024-0042',
        label: 'Strong quiz performance',
        impact: 0.14,
        positive: true,
    },
    {
        id: 'PE-005',
        studentId: 'STU-2024-0042',
        label: 'Active forum participation',
        impact: 0.09,
        positive: true,
    },

    // ── Chidi Eze (STU-2024-0043) ──
    {
        id: 'PE-006',
        studentId: 'STU-2024-0043',
        label: 'Multiple missed deadlines',
        impact: -0.41,
        positive: false,
    },
    {
        id: 'PE-007',
        studentId: 'STU-2024-0043',
        label: 'Low attendance rate',
        impact: -0.33,
        positive: false,
    },
    {
        id: 'PE-008',
        studentId: 'STU-2024-0043',
        label: 'Poor mid-semester scores',
        impact: -0.28,
        positive: false,
    },
    {
        id: 'PE-009',
        studentId: 'STU-2024-0043',
        label: 'Consistent lab attendance',
        impact: 0.11,
        positive: true,
    },
    {
        id: 'PE-010',
        studentId: 'STU-2024-0043',
        label: 'Peer study group member',
        impact: 0.07,
        positive: true,
    },

    // ── Ngozi Adeyemi (STU-2024-0044) ──
    {
        id: 'PE-011',
        studentId: 'STU-2024-0044',
        label: 'High assignment completion',
        impact: 0.38,
        positive: true,
    },
    {
        id: 'PE-012',
        studentId: 'STU-2024-0044',
        label: 'Excellent attendance rate',
        impact: 0.29,
        positive: true,
    },
    {
        id: 'PE-013',
        studentId: 'STU-2024-0044',
        label: 'Top quiz scores',
        impact: 0.22,
        positive: true,
    },
    {
        id: 'PE-014',
        studentId: 'STU-2024-0044',
        label: 'Heavy elective course load',
        impact: -0.08,
        positive: false,
    },
    {
        id: 'PE-015',
        studentId: 'STU-2024-0044',
        label: 'Late submission (one item)',
        impact: -0.04,
        positive: false,
    },
]