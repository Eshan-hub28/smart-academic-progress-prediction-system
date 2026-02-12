import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
const YEARS = [1, 2, 3, 4];
const STUDENTS_PER_YEAR = 100;
const MIN_STAFF_PER_DEPT = 15;

const SUBJECTS_POOL = {
  CSE: ['Python', 'DSA', 'DBMS', 'OS', 'CN', 'AI', 'ML', 'SE', 'Compiler Design', 'Web Dev', 'Mobile Dev', 'Cloud Computing', 'Cyber Security', 'Data Mining', 'Big Data', 'IoT'],
  IT: ['Python', 'DSA', 'DBMS', 'OS', 'CN', 'Web Tech', 'Information Security', 'Software Testing', 'Data Science', 'Cloud Computing', 'Mobile Computing', 'E-Commerce', 'Network Security', 'Multimedia', 'Game Dev', 'ERP'],
  ECE: ['Circuit Theory', 'Electronic Devices', 'Digital Electronics', 'Signals & Systems', 'Control Systems', 'Microprocessors', 'VLSI', 'Embedded Systems', 'Communication Theory', 'Digital Signal Processing', 'Antennas', 'Microwave Engg', 'Optical Comm', 'Satellite Comm', 'Wireless Networks', 'Nano Electronics'],
  EEE: ['Circuit Theory', 'Electrical Machines I', 'Electrical Machines II', 'Power Systems', 'Control Systems', 'Power Electronics', 'Measurements', 'Digital Logic', 'Microcontrollers', 'High Voltage Engg', 'Renewable Energy', 'Electric Drives', 'Smart Grid', 'Protection & Switchgear', 'Utilisation of Energy', 'Special Electrical Machines'],
  MECH: ['Engg Mechanics', 'Thermodynamics', 'Fluid Mechanics', 'Strength of Materials', 'Manufacturing Tech', 'Kinematics of Machines', 'Dynamics of Machines', 'CAD/CAM', 'Heat Transfer', 'Finite Element Analysis', 'Mechatronics', 'Automobile Engg', 'Power Plant Engg', 'Robotics', 'Industrial Engg', 'Material Science'],
  CIVIL: ['Engg Mechanics', 'Fluid Mechanics', 'Surveying', 'Strength of Materials', 'Concrete Tech', 'Soil Mechanics', 'Environmental Engg', 'Structural Analysis', 'Transportation Engg', 'Hydrology', 'Construction Mgmt', 'Steel Structures', 'Prestressed Concrete', 'Foundation Engg', 'Urban Planning', 'Remote Sensing']
};

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
  "Shaurya", "Atharv", "Advik", "Pranav", "Advaith", "Aaryamann", "Dhruv", "Kabir", "Rudra", "Riyan",
  "Aanya", "Diya", "Saanvi", "Aadhya", "Pari", "Ananya", "Myra", "Riya", "Aaradhya", "Kiara",
  "Ira", "Fatima", "Zara", "Amaina", "Kayra", "Jiya", "Siya", "Prisha", "Anika", "Meera"
];

const LAST_NAMES = [
  "Sharma", "Verma", "Gupta", "Malhotra", "Bhatia", "Saxena", "Mehta", "Chopra", "Singh", "Kumar",
  "Patel", "Reddy", "Nair", "Iyer", "Rao", "Joshi", "Desai", "Jain", "Agarwal", "Mishra",
  "Yadav", "Das", "Roy", "Chowdhury", "Biswas", "Sinha", "Mukherjee", "Banerjee", "Chatterjee", "Dutta"
];

const SUBJECT_RESOURCES = {
  'Python': {
    advice: "Focus on mastering list comprehensions, decorators, and object-oriented programming concepts.",
    link: "https://www.learnpython.org/"
  },
  'DSA': {
    advice: "Practice solving linked list, tree, and graph problems. Focus on time complexity analysis.",
    link: "https://leetcode.com/explore/learn/"
  },
  'DBMS': {
    advice: "Deep dive into normalization (1NF-3NF) and practice writing complex nested SQL queries.",
    link: "https://www.w3schools.com/sql/"
  },
  'OS': {
    advice: "Study process scheduling algorithms, deadlock handling, and memory management techniques.",
    link: "https://www.geeksforgeeks.org/operating-systems/"
  },
  'CN': {
    advice: "Review the OSI model layers, TCP/IP protocols, and subnetting calculations.",
    link: "https://www.coursera.org/browse/computer-science/computer-networking"
  },
  'Web Dev': {
    advice: "Build a small project using React and Node.js to understand full-stack flow.",
    link: "https://fullstackopen.com/en/"
  },
  'AI': {
    advice: "Understand search algorithms (A*, BFS/DFS) and basic neural network architectures.",
    link: "https://www.kaggle.com/learn/intro-to-machine-learning"
  },
  'ML': {
    advice: "Focus on supervised vs unsupervised learning and understand model evaluation metrics.",
    link: "https://developers.google.com/machine-learning/crash-course"
  },
  'Java': {
    advice: "Strengthen your understanding of JVM internals, multithreading, and collections framework.",
    link: "https://dev.java/learn/"
  },
  'Mathematics': {
    advice: "Practice calculus and linear algebra problems daily.",
    link: "https://www.khanacademy.org/math"
  }
};

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomName() {
  return `${getRandomItem(FIRST_NAMES)} ${getRandomItem(LAST_NAMES)}`;
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateStaff() {
  const staff = [];
  let staffIdCounter = 1000;

  DEPARTMENTS.forEach(dept => {
    for (let i = 0; i < MIN_STAFF_PER_DEPT; i++) {
      const subjects = [];
      const numSubjects = getRandomInt(2, 4);
      const deptSubjects = [...SUBJECTS_POOL[dept]]; // Copy to avoid mutation if we pick unique

      // Pick random subjects from the department pool
      for (let j = 0; j < numSubjects; j++) {
        const subject = getRandomItem(deptSubjects);
        if (!subjects.includes(subject)) {
          subjects.push(subject);
        }
      }

      staff.push({
        staff_id: `STF${staffIdCounter++}`,
        name: getRandomName(),
        gender: getRandomItem(['Male', 'Female']),
        department: dept,
        experience_years: getRandomInt(1, 25),
        subjects_handled: subjects,
        // Analytics placeholders
        total_students_taught: 0,
        pass_count: 0,
        fail_count: 0,
        pass_percentage: 0,
        fail_percentage: 0,
        avg_student_cgpa: 0,
        above_8_count: 0,
        below_7_count: 0
      });
    }
  });

  return staff;
}

// Helper to assign semesters based on year
function getSemestersForYear(year) {
  if (year === 1) return [1, 2];
  if (year === 2) return [1, 2, 3, 4];
  if (year === 3) return [1, 2, 3, 4, 5, 6];
  if (year === 4) return [1, 2, 3, 4, 5, 6, 7, 8];
  return [];
}

const DIFFICULT_SUBJECTS = {
  'DSA': 0.75, 'OS': 0.8, 'CN': 0.85, 'Compiler Design': 0.78, 'Maths': 0.75,
  'Circuit Theory': 0.75, 'Control Systems': 0.8, 'VLSI': 0.78, 'EM Field': 0.75,
  'Thermodynamics': 0.8, 'Fluid Mechanics': 0.78, 'Engg Mechanics': 0.75,
  'Structural Analysis': 0.8, 'Soil Mechanics': 0.82, 'Hydrology': 0.9,
  'Digital Signal Processing': 0.78, 'Embedded Systems': 0.85
};

function generateStudents(staffList) {
  const students = [];
  let studentIdCounter = 20230001;

  DEPARTMENTS.forEach(dept => {
    YEARS.forEach(year => {
      for (let i = 0; i < STUDENTS_PER_YEAR; i++) {
        const sId = `STD${studentIdCounter++}`;
        const name = getRandomName();
        const gender = getRandomItem(['Male', 'Female']);

        // Student Aptitude: 0.6 (Average) to 1.0 (Top)
        // Some outliers: 10% are weak (0.4-0.6), 10% are excellent (0.9-1.0)
        let aptitude;
        const randApt = Math.random();
        if (randApt < 0.15) aptitude = getRandomInt(40, 60) / 100; // Weak
        else if (randApt > 0.85) aptitude = getRandomInt(85, 98) / 100; // Excellent
        else aptitude = getRandomInt(60, 85) / 100; // Average

        const student = {
          student_id: sId,
          name: name,
          gender: gender,
          department: dept,
          year: year,
          cgpa: 0,
          semesters: []
        };

        const semestersToGenerate = getSemestersForYear(year);
        let totalCreditPoints = 0;
        let totalCredits = 0;

        semestersToGenerate.forEach(sem => {
          const semesterData = {
            semester: sem,
            subjects: []
          };

          const numSubjects = getRandomInt(4, 6);
          const deptSubjects = [...SUBJECTS_POOL[dept]].sort(() => 0.5 - Math.random()).slice(0, numSubjects);

          deptSubjects.forEach(subName => {
            const eligibleStaff = staffList.filter(s => s.department === dept && s.subjects_handled.includes(subName));
            const assignedStaff = eligibleStaff.length > 0 ? getRandomItem(eligibleStaff) : staffList.find(s => s.department === dept);

            // Calculate Marks based on Aptitude and Difficulty
            const difficulty = DIFFICULT_SUBJECTS[subName] || 0.96; // Default ease (most subjects are relatively pass-able)
            const basePerformance = aptitude * 100;
            const subjectImpact = basePerformance * difficulty;

            // Random variation +/- 15
            // Adding a small chance of unexpected failure or success
            let variation = getRandomInt(-12, 18);
            if (Math.random() < 0.05) variation -= 20; // Bad day

            let marks = Math.floor(subjectImpact + variation);

            // Clamp marks
            if (marks > 100) marks = 100;
            if (marks < 0) marks = 0;

            // Ensure minimum pass for high aptitude students (unless difficult subject)
            // if (aptitude > 0.8 && marks < 50 && difficulty > 0.8) marks = 50;

            const isFail = marks < 50;

            const subjectEntry = {
              subject_name: subName,
              marks: marks,
              result: isFail ? 'Fail' : 'Pass',
              arrear_status: isFail,
              staff_id: assignedStaff ? assignedStaff.staff_id : 'UNKNOWN',
              staff_name: assignedStaff ? assignedStaff.name : 'Unknown',
              credits: 4
            };

            // Improvement Insights if Failed
            if (isFail) {
              const resource = SUBJECT_RESOURCES[subName] || {
                advice: "Review the core textbook chapters and solve back-of-chapter exercises.",
                link: "https://www.coursera.org/"
              };

              subjectEntry.improvement_insights = {
                weak_topics: ['Topic A', 'Topic B'],
                suggested_focus: 'Review core concepts',
                difficulty_level: 'High',
                recommended_action: 'Complete 5 practice problems per day.',
                specific_advice: resource.advice,
                learning_resource: resource.link
              };
            }

            semesterData.subjects.push(subjectEntry);

            if (assignedStaff) {
              assignedStaff.total_students_taught++;
              if (isFail) assignedStaff.fail_count++;
              else assignedStaff.pass_count++;
            }
          });

          let semTotalPoints = 0;
          semesterData.subjects.forEach(sub => {
            let gradePoint = 0;
            if (sub.marks >= 90) gradePoint = 10;
            else if (sub.marks >= 80) gradePoint = 9;
            else if (sub.marks >= 70) gradePoint = 8;
            else if (sub.marks >= 60) gradePoint = 7;
            else if (sub.marks >= 50) gradePoint = 6;
            else gradePoint = 0;

            semTotalPoints += gradePoint * sub.credits;
            totalCredits += sub.credits;
            totalCreditPoints += gradePoint * sub.credits;
          });

          semesterData.gpa = (semTotalPoints / (semesterData.subjects.length * 4)).toFixed(2);
          student.semesters.push(semesterData);
        });

        student.cgpa = totalCredits > 0 ? (totalCreditPoints / totalCredits).toFixed(2) : 0;
        students.push(student);
      }
    });
  });

  return students;
}


// Main Execution
const staffData = generateStaff();
const studentData = generateStudents(staffData);

// Finalize Staff Analytics
staffData.forEach(staff => {
  staff.pass_percentage = staff.total_students_taught > 0 ? ((staff.pass_count / staff.total_students_taught) * 100).toFixed(2) : 0;
  staff.fail_percentage = staff.total_students_taught > 0 ? ((staff.fail_count / staff.total_students_taught) * 100).toFixed(2) : 0;
});

const output = {
  departments: DEPARTMENTS,
  staff: staffData,
  students: studentData
};

const outputPath = path.join(__dirname, '../src/data/university_data.json');

// Ensure directory exists
const dir = path.dirname(outputPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
console.log(`Generated ${studentData.length} students and ${staffData.length} staff.`);
console.log(`Wrote data to ${outputPath}`);
