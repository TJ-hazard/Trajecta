// ============================================================
// MOCK DATA — Replace these values with your ML model output
// Each section is labeled with the expected data shape
// ============================================================

// ----- STUDENT DATA -----
export const currentStudent = {
  id: 'STU-2024-0042',
  name: 'Amara Okafor',
  program: 'B.Sc. Computer Science',
  level: '300 Level',
  department: 'Computer Science',
  advisor: 'Dr. Emeka Nwosu',
  enrollmentYear: 2022,
}

// ---- ML OUTPUT: CGPA Predictions ----
// Replace with: { current: number, predicted: number, trend: 'up'|'down'|'stable' }
export const cgpaData = {
  current: 4.13,
  predicted: 3.89,        // REPLACE WITH ML MODEL OUTPUT
  trend: 'down',          // REPLACE WITH ML MODEL OUTPUT
  riskLevel: 'medium',    // REPLACE WITH ML MODEL OUTPUT: 'low' | 'medium' | 'high'
}

// ---- ML OUTPUT: CGPA History + Predictions per semester ----
// Replace predicted semesters with your model's forecast
export const cgpaHistory = [
  { semester: '100/1', cgpa: 3.45, type: 'actual' },
  { semester: '100/2', cgpa: 3.28, type: 'actual' },
  { semester: '200/1', cgpa: 3.15, type: 'actual' },
  { semester: '200/2', cgpa: 3.12, type: 'actual' },
  { semester: '300/1', cgpa: 2.85, type: 'predicted' },  // REPLACE WITH ML MODEL OUTPUT
  { semester: '300/2', cgpa: 2.70, type: 'predicted' },  // REPLACE WITH ML MODEL OUTPUT
]

// ---- ML OUTPUT: Course Failure Probabilities ----
// Shape: Array<{ course: string, code: string, failureProbability: number (0-1), credits: number }>
export const coursePredictions = [
  { course: 'Design & Analysis of Algorithms', code: 'CSC 311', failureProbability: 0.72, credits: 3 }, // REPLACE
  { course: 'Linear Algebra', code: 'MTH 305', failureProbability: 0.58, credits: 3 },                  // REPLACE
  { course: 'Computer Networks', code: 'CSC 315', failureProbability: 0.31, credits: 3 },               // REPLACE
  { course: 'Software Engineering', code: 'CSC 321', failureProbability: 0.18, credits: 3 },            // REPLACE
  { course: 'Database Management', code: 'CSC 317', failureProbability: 0.12, credits: 3 },             // REPLACE
]

// ---- ML OUTPUT: SHAP Feature Explanations ----
// Shape: Array<{ factor: string, impact: number (negative = bad), direction: 'negative'|'positive' }>
export const predictionExplanations = [
  { factor: 'Low assignment completion', impact: -0.32, direction: 'negative' },  // REPLACE
  { factor: 'Low attendance rate', impact: -0.25, direction: 'negative' },        // REPLACE
  { factor: 'Heavy course load', impact: -0.18, direction: 'negative' },          // REPLACE
  { factor: 'Strong quiz performance', impact: +0.14, direction: 'positive' },    // REPLACE
  { factor: 'Active forum participation', impact: +0.09, direction: 'positive' }, // REPLACE
]

// ---- ML OUTPUT: Planning Recommendations ----
export const planningRecommendations = [
  { type: 'warning', title: 'Reduce Course Load', description: 'Dropping to 12 credits this semester may improve your projected CGPA by 0.2 points.' },
  { type: 'action', title: 'Schedule Weekly Tutoring', description: 'Algorithms and Linear Algebra tutoring sessions are available Mon/Wed at 3PM.' },
  { type: 'info', title: 'Reschedule Elective', description: 'Consider moving CSC 331 (Elective) to next semester when your core workload reduces.' },
]

// ---- ALERTS ----
// Shape: Array<{ id, severity, message, timestamp, read }>
export const alertsData = [
  {
    id: 'ALT-001',
    severity: 'high',
    message: 'Predicted CGPA may fall below 2.5 next semester. Consider scheduling an academic advisor meeting.',
    timestamp: '2024-03-10T09:00:00',
    read: false,
  },
  {
    id: 'ALT-002',
    severity: 'medium',
    message: 'Assignment completion rate for CSC 311 dropped to 55% this week.',
    timestamp: '2024-03-08T14:30:00',
    read: false,
  },
  {
    id: 'ALT-003',
    severity: 'low',
    message: 'You have not attended MTH 305 in the last 2 weeks. Attendance may impact your grade.',
    timestamp: '2024-03-06T08:00:00',
    read: true,
  },
]

// ---- ADVISOR DATA -----
export const advisorStudents = [
  { id: 'STU-2024-0042', name: 'Amara Okafor', level: '300L', cgpa: 3.12, predictedCgpa: 2.85, risk: 'medium', program: 'Computer Science', lastSeen: '2 days ago', alertCount: 2 },
  { id: 'STU-2024-0018', name: 'Biodun Adeyemi', level: '200L', cgpa: 1.85, predictedCgpa: 1.60, risk: 'high', program: 'Computer Science', lastSeen: '1 week ago', alertCount: 4 },
  { id: 'STU-2024-0055', name: 'Chidi Eze', level: '400L', cgpa: 3.68, predictedCgpa: 3.72, risk: 'low', program: 'Computer Science', lastSeen: 'Today', alertCount: 0 },
  { id: 'STU-2024-0031', name: 'Funke Balogun', level: '300L', cgpa: 2.45, predictedCgpa: 2.20, risk: 'high', program: 'Computer Science', lastSeen: '3 days ago', alertCount: 3 },
  { id: 'STU-2024-0067', name: 'Ngozi Obi', level: '100L', cgpa: 3.90, predictedCgpa: 3.85, risk: 'low', program: 'Computer Science', lastSeen: 'Today', alertCount: 0 },
  { id: 'STU-2024-0079', name: 'Tunde Fashola', level: '200L', cgpa: 2.78, predictedCgpa: 2.55, risk: 'medium', program: 'Computer Science', lastSeen: '4 days ago', alertCount: 1 },
]

// ---- ADVISOR ALERTS ----
export const advisorAlerts = [
  { id: 'ADV-ALT-001', studentName: 'Biodun Adeyemi', studentId: 'STU-2024-0018', severity: 'high', message: 'CGPA predicted to drop below 1.5. Immediate intervention recommended.', timestamp: '2024-03-10T09:00:00', read: false },
  { id: 'ADV-ALT-002', studentName: 'Funke Balogun', studentId: 'STU-2024-0031', severity: 'high', message: 'Student has missed 6 consecutive classes in MTH 305.', timestamp: '2024-03-09T11:00:00', read: false },
  { id: 'ADV-ALT-003', studentName: 'Amara Okafor', studentId: 'STU-2024-0042', severity: 'medium', message: 'Assignment completion rate dropped to 55% this week.', timestamp: '2024-03-08T14:30:00', read: false },
  { id: 'ADV-ALT-004', studentName: 'Tunde Fashola', studentId: 'STU-2024-0079', severity: 'medium', message: 'Predicted CGPA decline of 0.23 points next semester.', timestamp: '2024-03-07T10:00:00', read: true },
]

// ---- WHAT-IF SCENARIO (used by WhatIfAnalysis page) ----
// The WhatIfAnalysis page calls your ML model with these inputs
// Replace simulatePrediction() in hooks/useWhatIf.js with your actual model call
export const whatIfCourses = [
  { code: 'CSC 311', name: 'Design & Analysis of Algorithms', credits: 3, currentScore: 45 },
  { code: 'MTH 305', name: 'Linear Algebra', credits: 3, currentScore: 52 },
  { code: 'CSC 315', name: 'Computer Networks', credits: 3, currentScore: 68 },
  { code: 'CSC 321', name: 'Software Engineering', credits: 3, currentScore: 74 },
  { code: 'CSC 317', name: 'Database Management', credits: 3, currentScore: 80 },
]


// ============================================================
// mockData.js — AcadEx shared mock data
// Extend your existing mockData.js with these exports.
// ============================================================

// ── Student profile (used by Transcript) ────────────────────
export const studentProfile = {
  name: "Amara Okafor",
  matricNumber: "CSC/2021/045",
  department: "Computer Science",
  faculty: "Science & Technology",
  institution: "University of Lagos",
  programme: "B.Sc. Computer Science",
  entryYear: 2021,
  expectedGraduation: 2025,
  currentLevel: "300L",
  status: "Active",
};

// ── Grading scale (5-point) ──────────────────────────────────
export const gradingScale = [
  { grade: "A", min: 70, max: 100, points: 5, remark: "Excellent" },
  { grade: "B", min: 60, max: 69, points: 4, remark: "Good" },
  { grade: "C", min: 50, max: 59, points: 3, remark: "Average" },
  { grade: "D", min: 45, max: 49, points: 2, remark: "Pass" },
  { grade: "E", min: 40, max: 44, points: 1, remark: "Weak Pass" },
  { grade: "F", min: 0, max: 39, points: 0, remark: "Fail" },
];

// ── Academic history — all semesters ────────────────────────
export const academicHistory = [
  {
    level: "100",
    semester: 1,
    label: "100L — First Semester",
    session: "2021/2022",
    courses: [
      { code: "CSC 101", title: "Introduction to Computing", units: 3, score: 78, grade: "A", points: 5 },
      { code: "MTH 101", title: "Calculus I", units: 3, score: 65, grade: "B", points: 4 },
      { code: "PHY 101", title: "General Physics I", units: 3, score: 72, grade: "A", points: 5 },
      { code: "ENG 101", title: "Communication Skills", units: 2, score: 80, grade: "A", points: 5 },
      { code: "GNS 101", title: "Use of English", units: 2, score: 58, grade: "C", points: 3 },
    ],
  },
  {
    level: "100",
    semester: 2,
    label: "100L — Second Semester",
    session: "2021/2022",
    courses: [
      { code: "CSC 102", title: "Problem Solving with Computers", units: 3, score: 74, grade: "A", points: 5 },
      { code: "MTH 102", title: "Calculus II", units: 3, score: 62, grade: "B", points: 4 },
      { code: "PHY 102", title: "General Physics II", units: 3, score: 55, grade: "C", points: 3 },
      { code: "STA 101", title: "Statistics for Science", units: 2, score: 69, grade: "B", points: 4 },
      { code: "GNS 102", title: "History & Philosophy of Sci.", units: 2, score: 73, grade: "A", points: 5 },
    ],
  },
  {
    level: "200",
    semester: 1,
    label: "200L — First Semester",
    session: "2022/2023",
    courses: [
      { code: "CSC 201", title: "Data Structures", units: 3, score: 76, grade: "A", points: 5 },
      { code: "CSC 203", title: "Digital Logic Design", units: 3, score: 60, grade: "B", points: 4 },
      { code: "MTH 201", title: "Linear Algebra I", units: 3, score: 58, grade: "C", points: 3 },
      { code: "CSC 205", title: "Discrete Mathematics", units: 3, score: 71, grade: "A", points: 5 },
      { code: "ELE 201", title: "Circuit Theory", units: 2, score: 48, grade: "D", points: 2 },
    ],
  },
  {
    level: "200",
    semester: 2,
    label: "200L — Second Semester",
    session: "2022/2023",
    courses: [
      { code: "CSC 202", title: "Object-Oriented Programming", units: 3, score: 80, grade: "A", points: 5 },
      { code: "CSC 204", title: "Computer Organisation", units: 3, score: 66, grade: "B", points: 4 },
      { code: "MTH 202", title: "Numerical Methods", units: 3, score: 54, grade: "C", points: 3 },
      { code: "CSC 206", title: "Theory of Computation", units: 3, score: 63, grade: "B", points: 4 },
      { code: "STA 202", title: "Probability & Statistics", units: 2, score: 70, grade: "A", points: 5 },
    ],
  },
  {
    level: "300",
    semester: 1,
    label: "300L — First Semester",
    session: "2023/2024",
    courses: [
      { code: "CSC 311", title: "Design & Analysis of Algorithms", units: 3, score: 52, grade: "C", points: 3 },
      { code: "MTH 305", title: "Linear Algebra II", units: 3, score: 55, grade: "C", points: 3 },
      { code: "CSC 315", title: "Computer Networks", units: 3, score: 68, grade: "B", points: 4 },
      { code: "CSC 321", title: "Software Engineering", units: 3, score: 74, grade: "A", points: 5 },
      { code: "CSC 317", title: "Database Management", units: 3, score: 77, grade: "A", points: 5 },
    ],
  },
];

// ── Attendance records ───────────────────────────────────────
export const attendanceRecords = [
  {
    semester: "300L — First Semester (2023/2024)",
    courses: [
      { code: "CSC 311", title: "Design & Analysis of Algorithms", attended: 18, total: 30, percentage: 60 },
      { code: "MTH 305", title: "Linear Algebra II", attended: 20, total: 30, percentage: 67 },
      { code: "CSC 315", title: "Computer Networks", attended: 26, total: 30, percentage: 87 },
      { code: "CSC 321", title: "Software Engineering", attended: 28, total: 30, percentage: 93 },
      { code: "CSC 317", title: "Database Management", attended: 27, total: 30, percentage: 90 },
    ],
  },
  {
    semester: "200L — Second Semester (2022/2023)",
    courses: [
      { code: "CSC 202", title: "Object-Oriented Programming", attended: 29, total: 30, percentage: 97 },
      { code: "CSC 204", title: "Computer Organisation", attended: 25, total: 30, percentage: 83 },
      { code: "MTH 202", title: "Numerical Methods", attended: 22, total: 30, percentage: 73 },
      { code: "CSC 206", title: "Theory of Computation", attended: 24, total: 30, percentage: 80 },
      { code: "STA 202", title: "Probability & Statistics", attended: 28, total: 30, percentage: 93 },
    ],
  },
];

// ── CGPA Calculator seed courses (editable) ──────────────────
export const calculatorSemesters = academicHistory.map((sem) => ({
  label: sem.label,
  session: sem.session,
  courses: sem.courses.map((c) => ({
    code: c.code,
    title: c.title,
    units: c.units,
    grade: c.grade,
  })),
}));