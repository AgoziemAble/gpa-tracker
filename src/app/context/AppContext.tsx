import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged, 
  User as FirebaseUser, 
  sendPasswordResetEmail, 
  sendEmailVerification 
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  onSnapshot, 
  serverTimestamp 
} from "firebase/firestore";
import { auth, db } from "../firebase";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Grade = "A" | "B" | "C" | "D" | "E" | "F";
export type Level = "100" | "200" | "300" | "400" | "500";
export type SemesterType = "First" | "Second";

export interface Course {
  id: string;
  code: string;
  title: string;
  unit: number;
  grade: Grade;
  semesterId: string;
}

export interface Semester {
  id: string;
  level: Level;
  type: SemesterType;
  label: string;
  userId: string;
  courses: Course[];
  archived: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  university: string;
  faculty: string;
  department: string;
  level: Level;
  matricNumber: string;
  photoURL: string;
  role: "student" | "admin";
  participateInLeaderboard: boolean;
  targetCGPA: number;
  targetGPA: number;
  anonymousId: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: "milestone" | "reminder" | "update";
}

export interface LeaderboardEntry {
  anonymousId: string;
  cgpa: number;
  faculty: string;
  level: Level;
  university: string;
  department: string;
}

// ─── Grade Points (Nigerian 5-point scale) ────────────────────────────────────

export const GRADE_POINTS: Record<Grade, number> = {
  A: 5, B: 4, C: 3, D: 2, E: 1, F: 0,
};

export const GRADE_LABELS: Record<Grade, string> = {
  A: "Excellent (70-100%)",
  B: "Good (60-69%)",
  C: "Average (50-59%)",
  D: "Below Average (45-49%)",
  E: "Pass (40-44%)",
  F: "Fail (0-39%)",
};

// ─── Nigerian Universities Data ───────────────────────────────────────────────

export const UNIVERSITIES = [
  "Abubakar Tafawa Balewa University (ATBU)",
  "Ahmadu Bello University (ABU)",
  "Bayero University Kano (BUK)",
  "Federal University Birnin Kebbi",
  "Federal University Dutse",
  "Federal University Dutsin-Ma",
  "Federal University Gashua",
  "Federal University Gusau",
  "Federal University Kashere",
  "Federal University Lafia",
  "Federal University Lokoja",
  "Alex Ekwueme Federal University Ndufu-Alike (FUNAI)",
  "Federal University Otuoke",
  "Federal University Oye-Ekiti",
  "Federal University Wukari",
  "Federal University of Agriculture Abeokuta (FUNAAB)",
  "Federal University of Petroleum Resources (FUPRE)",
  "Federal University of Technology Akure (FUTA)",
  "Federal University of Technology Minna (FUTMinna)",
  "Federal University of Technology Owerri (FUTO)",
  "Joseph Sarwuan Tarka University Makurdi",
  "Michael Okpara University of Agriculture Umudike (MOUAU)",
  "Modibbo Adama University Yola",
  "National Open University of Nigeria (NOUN)",
  "Nigerian Defence Academy (NDA)",
  "Nigeria Police Academy Wudil",
  "Nnamdi Azikiwe University (UNIZIK)",
  "Obafemi Awolowo University (OAU)",
  "University of Abuja",
  "University of Benin (UNIBEN)",
  "University of Calabar (UNICAL)",
  "University of Ibadan (UI)",
  "University of Ilorin (UNILORIN)",
  "University of Jos (UNIJOS)",
  "University of Lagos (UNILAG)",
  "University of Maiduguri (UNIMAID)",
  "University of Nigeria Nsukka (UNN)",
  "University of Port Harcourt (UNIPORT)",
  "University of Uyo (UNIUYO)",
  "Usmanu Danfodiyo University",
  "Abia State University (ABSU)",
  "Adamawa State University Mubi",
  "Adekunle Ajasin University Akungba",
  "Akwa Ibom State University of Technology",
  "Ambrose Alli University Ekpoma",
  "Anambra State University of Science and Technology (ANSU)",
  "Bauchi State University Gadau",
  "Benue State University Makurdi",
  "Bukar Abba Ibrahim University Damaturu",
  "Cross River State University of Science and Technology (CRUTECH)",
  "Delta State University (DELSU)",
  "Ebonyi State University (EBSU)",
  "Ekiti State University (EKSU)",
  "Enugu State University of Science and Technology (ESUT)",
  "Gombe State University",
  "Ibrahim Badamasi Babangida University Lapai",
  "Ignatius Ajuru University of Education",
  "Imo State University (IMSU)",
  "Kaduna State University (KASU)",
  "Kano University of Science and Technology (KUST)",
  "Kebbi State University",
  "Kogi State University Anyigba",
  "Kwara State University (KWASU)",
  "Ladoke Akintola University of Technology (LAUTECH)",
  "Lagos State University (LASU)",
  "Nasarawa State University",
  "Niger Delta University",
  "Olabisi Onabanjo University (OOU)",
  "Ondo State University of Science and Technology",
  "Osun State University (UNIOSUN)",
  "Oyo State University of Ibadan",
  "Plateau State University Bokkos",
  "Redeemer's University Ede",
  "Rivers State University",
  "Sokoto State University",
  "Taraba State University",
  "Yobe State University",
  "Zamfara State University",
  "Afe Babalola University (ABUAD)",
  "American University of Nigeria (AUN)",
  "Anchor University",
  "Augustine University",
  "Babcock University",
  "Baze University",
  "Benson Idahosa University",
  "Bowen University",
  "Caleb University",
  "Chrisland University",
  "Covenant University",
  "Crawford University",
  "Crescent University",
  "Dame Patience Goodluck Jonathan University",
  "Edwin Clark University",
  "Elizade University",
  "Evangel University Akaeze",
  "Godfrey Okoye University",
  "Gregory University",
  "Hallmark University",
  "Hezekiah University",
  "Igbinedion University",
  "Landmark University",
  "Lead City University Ibadan",
  "Madonna University",
  "McPherson University",
  "Mountain Top University",
  "Novena University",
  "Nile University of Nigeria",
  "Pan-Atlantic University (PAU)",
  "Paul University",
  "Precious Cornerstone University",
  "Redeemed Christian Bible University",
  "Rhema University",
  "Sam Adegboyega University",
  "Southwestern University",
  "Summit University",
  "Tansian University",
  "The University of Management and Technology",
  "Trinity University",
  "Veritas University",
  "Wesley University",
  "Western Delta University",
  "Federal University of Environment and Technology Tai",
  "Federal University of Applied Sciences Kachia",
  "Federal University of Agriculture and Developmental Studies Iragbiji",
  "Federal University of Technology and Environmental Studies Iyin-Ekiti",
  "Federal University of Agriculture and Technology Okeho",
  "Abdulsalam Abubakar University of Agriculture and Climate Action Mokwa",
  "Ebonyi State University of ICT, Science and Technology Oferekpe",
  "Cross River University of Education and Entrepreneurship Akamkpa",
  "Benue State University of Agriculture, Science and Technology Ihugh",
  "Leadership University Abuja",
  "Jimoh Babalola University Ilorin",
  "Bridget University Mbaise",
  "Greenland University Jalingo",
  "JEFAP University Suleja",
  "Azione Verde University Amaigbo",
  "Unique Open University Ojo",
];

export const FACULTIES: Record<string, string[]> = {
  "University of Lagos (UNILAG)": [
    "Faculty of Science", "Faculty of Engineering", "Faculty of Arts",
    "Faculty of Social Sciences", "Faculty of Law", "Faculty of Education",
    "Faculty of Medicine", "Faculty of Business Administration",
    "Faculty of Environmental Sciences", "Faculty of Technology",
  ],
  "Obafemi Awolowo University (OAU)": [
    "Faculty of Science", "Faculty of Engineering & Technology", "Faculty of Arts",
    "Faculty of Social Sciences", "Faculty of Law", "Faculty of Education",
    "Faculty of Clinical Sciences", "Faculty of Administration",
    "Faculty of Agriculture", "Faculty of Environmental Design & Management",
  ],
  default: [
    "Faculty of Science", "Faculty of Engineering", "Faculty of Engineering & Technology",
    "Faculty of Arts", "Faculty of Social Sciences", "Faculty of Law",
    "Faculty of Education", "Faculty of Medicine", "Faculty of Clinical Sciences",
    "Faculty of Business Administration", "Faculty of Administration",
    "Faculty of Agriculture", "Faculty of Environmental Sciences",
    "Faculty of Technology",
  ],
};

export const DEPARTMENTS: Record<string, string[]> = {
  "Faculty of Science": [
    "Computer Science", "Mathematics", "Physics", "Chemistry", "Biology",
    "Biochemistry", "Statistics", "Geology", "Microbiology", "Botany", "Zoology",
    "Industrial Chemistry", "Pure & Applied Mathematics", "Industrial Physics",
    "Computer Mathematics", "Environmental Management & Toxicology",
  ],
  "Faculty of Engineering": [
    "Civil Engineering", "Electrical Engineering", "Mechanical Engineering",
    "Chemical Engineering", "Computer Engineering", "Systems Engineering",
    "Petroleum & Gas Engineering", "Agricultural Engineering", "Aerospace Engineering",
    "Biomedical Engineering", "Mechatronics Engineering", "Marine Engineering",
    "Metallurgical & Materials Engineering", "Petrochemical Engineering",
  ],
  "Faculty of Engineering & Technology": [
    "Civil Engineering", "Electrical Engineering", "Mechanical Engineering",
    "Chemical Engineering", "Computer Engineering", "Petroleum Engineering",
    "Agricultural & Bio-Resources Engineering", "Mechatronics Engineering",
  ],
  "Faculty of Arts": [
    "English", "History & International Studies", "Philosophy", "Linguistics",
    "Theatre Arts", "French", "Religious Studies", "Arabic & Islamic Studies",
    "Christian Religious Studies", "Classics", "Creative Arts", "Music",
  ],
  "Faculty of Social Sciences": [
    "Economics", "Psychology", "Sociology & Anthropology", "Political Science",
    "Mass Communication", "Criminology & Security Studies", "Geography",
    "International Relations", "Public Administration", "Demography & Social Statistics",
    "Peace Studies & Conflict Resolution", "Social Work",
  ],
  "Faculty of Law": ["Law"],
  "Faculty of Education": [
    "Educational Management", "Guidance & Counselling",
    "Science Education", "Arts Education", "Educational Technology",
    "Early Childhood Education", "Adult Education", "Special Education",
    "Business Education", "Home Economics Education", "Physical & Health Education",
  ],
  "Faculty of Medicine": [
    "Medicine & Surgery", "Nursing Science", "Pharmacy", "Public Health",
    "Medical Laboratory Science", "Physiology", "Anatomy", "Dentistry",
    "Optometry", "Radiography", "Physiotherapy", "Human Nutrition & Dietetics",
  ],
  "Faculty of Clinical Sciences": ["Medicine & Surgery", "Nursing", "Pharmacy"],
  "Faculty of Business Administration": [
    "Accounting", "Finance", "Marketing", "Business Administration",
    "Insurance", "Banking & Finance", "Entrepreneurship", "Economics",
    "Human Resource Management", "International Business", "Transport Management",
  ],
  "Faculty of Administration": [
    "Accounting", "Finance", "Marketing", "Business Administration",
    "Public Administration", "Local Government Studies",
  ],
  "Faculty of Agriculture": [
    "Agricultural Economics", "Animal Science", "Crop Science", "Soil Science",
    "Fisheries & Aquaculture", "Forestry & Wildlife Management",
    "Agricultural Extension & Rural Development",
  ],
  "Faculty of Environmental Sciences": [
    "Architecture", "Urban & Regional Planning", "Quantity Surveying",
    "Estate Management", "Building Technology", "Surveying & Geoinformatics",
    "Environmental Management",
  ],
  "Faculty of Technology": [
    "Computer Science", "Information Technology", "Software Engineering",
    "Cyber Security", "Data Science", "Information Systems",
  ],
  default: ["Computer Science", "Engineering", "Arts", "Social Sciences", "Law", "Business Administration"],
};

// ─── GPA Calculation ──────────────────────────────────────────────────────────

export function calcGPA(courses: Course[]): number {
  if (!courses.length) return 0;
  const totalPoints = courses.reduce((s, c) => s + GRADE_POINTS[c.grade] * c.unit, 0);
  const totalUnits = courses.reduce((s, c) => s + c.unit, 0);
  return totalUnits ? totalPoints / totalUnits : 0;
}

export function calcCGPA(semesters: Semester[]): number {
  const allCourses = semesters.flatMap((s) => s.courses);
  return calcGPA(allCourses);
}

export function getAcademicStanding(cgpa: number): { label: string; color: string } {
  if (cgpa >= 4.5) return { label: "First Class", color: "text-green-600" };
  if (cgpa >= 3.5) return { label: "Second Class Upper", color: "text-blue-600" };
  if (cgpa >= 2.4) return { label: "Second Class Lower", color: "text-yellow-600" };
  if (cgpa >= 1.5) return { label: "Third Class", color: "text-orange-600" };
  if (cgpa > 0) return { label: "Pass", color: "text-red-500" };
  return { label: "No Records", color: "text-muted-foreground" };
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextType {
  user: User | null;
  semesters: Semester[];
  leaderboard: LeaderboardEntry[];
  notifications: Notification[];
  isAuthenticated: boolean;
  darkMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
  register: (data: Partial<User> & { email: string; password: string }) => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
  addSemester: (semester: Omit<Semester, "id" | "userId" | "courses" | "createdAt">) => Promise<void>;
  updateSemester: (id: string, data: Partial<Semester>) => Promise<void>;
  deleteSemester: (id: string) => Promise<void>;
  addCourse: (semesterId: string, course: Omit<Course, "id" | "semesterId">) => Promise<void>;
  updateCourse: (semesterId: string, courseId: string, data: Partial<Course>) => Promise<void>;
  deleteCourse: (semesterId: string, courseId: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  toggleDarkMode: () => void;
  cgpa: number;
  totalUnits: number;
  totalCourses: number;
}

const AppContext = createContext<AppContextType | null>(null);

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

function generateAnonymousId() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  // Calculate current CGPA
  const allCourses = semesters.flatMap((s) => s.courses);
  const cgpa = calcCGPA(semesters);
  const totalUnits = allCourses.reduce((s, c) => s + c.unit, 0);
  const totalCourses = allCourses.length;

  // Function to sync user to leaderboard
  const syncToLeaderboard = useCallback(async (currentUser: User, currentSemesters: Semester[]) => {
    try {
      const userCgpa = calcCGPA(currentSemesters);
      
      // Check if user wants to participate and has enough data
      if (
        currentUser.participateInLeaderboard &&
        currentUser.university &&
        currentUser.faculty &&
        currentUser.department
      ) {
        // Update their entry
        const leaderboardEntry: LeaderboardEntry = {
          anonymousId: currentUser.anonymousId,
          cgpa: userCgpa,
          university: currentUser.university,
          faculty: currentUser.faculty,
          department: currentUser.department,
          level: currentUser.level,
        };
        
        // Use anonymousId as the document ID to make updates easy
        await setDoc(doc(db, "leaderboard", currentUser.anonymousId), leaderboardEntry);
      } else {
        // Remove from leaderboard if they don't want to participate or missing data
        try {
          await deleteDoc(doc(db, "leaderboard", currentUser.anonymousId));
        } catch (e) {
          // Ignore errors if doc doesn't exist
        }
      }
    } catch (e) {
      console.error("Leaderboard sync error:", e);
    }
  }, []);

  useEffect(() => {
    // Handle redirect result when page loads (for Google sign-in)
    async function processRedirectResult() {
      try {
        const result = await getRedirectResult(auth);
        if (result?.user) {
          console.log("Google sign-in successful:", result.user.email);
          // The onAuthStateChanged will take over from here
        }
      } catch (error) {
        console.error("Google redirect sign-in error:", error);
      }
    }
    processRedirectResult();

    const saved = localStorage.getItem("gpa_dark_mode");
    if (saved === "true") {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("gpa_dark_mode", darkMode.toString());
  }, [darkMode]);

  // Sync to leaderboard when user or semesters change
  useEffect(() => {
    async function sync() {
      if (user) {
        try {
          if (semesters.length > 0 || user.participateInLeaderboard) {
            console.log("Syncing to leaderboard...");
            await syncToLeaderboard(user, semesters);
          } else if (!user.participateInLeaderboard) {
            console.log("Removing from leaderboard...");
            await deleteDoc(doc(db, "leaderboard", user.anonymousId));
          }
        } catch (e) {
          console.error("Leaderboard sync error:", e);
        }
      }
    }
    sync();
  }, [user, semesters, syncToLeaderboard]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        
        // If user document doesn't exist (e.g. first time Google sign in via redirect)
        if (!userDoc.exists()) {
          const newUser: Omit<User, "id"> = {
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || "New Student",
            university: "",
            faculty: "",
            department: "",
            level: "100",
            matricNumber: "",
            photoURL: firebaseUser.photoURL || "",
            role: "student",
            participateInLeaderboard: false,
            targetCGPA: 4.0,
            targetGPA: 4.0,
            anonymousId: generateAnonymousId(),
            emailVerified: firebaseUser.emailVerified,
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, "users", firebaseUser.uid), newUser);
          userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        }

        if (userDoc.exists()) {
          const userData = userDoc.data() as Omit<User, "id">;
          const currentUser = {
            id: firebaseUser.uid,
            ...userData,
            emailVerified: firebaseUser.emailVerified,
          };
          setUser(currentUser);

          // Subscribe to semesters
          const q = query(collection(db, "semesters"), where("userId", "==", firebaseUser.uid));
          const unsubscribeSemesters = onSnapshot(q, (snapshot) => {
            const semestersData: Semester[] = [];
            snapshot.forEach((doc) => {
              semestersData.push({ id: doc.id, ...doc.data() } as Semester);
            });
            
            // Sort semesters in serial order: 100 First → 100 Second → ... → 500 Second
            const sortedSemesters = [...semestersData].sort((a, b) => {
              // First compare by level (convert to number for comparison)
              const levelDiff = parseInt(a.level) - parseInt(b.level);
              if (levelDiff !== 0) {
                return levelDiff;
              }
              // If same level, compare by semester type: First comes before Second
              if (a.type === "First" && b.type === "Second") return -1;
              if (a.type === "Second" && b.type === "First") return 1;
              return 0;
            });
            
            setSemesters(sortedSemesters);
          });

          // Subscribe to notifications
          const qNotifications = query(collection(db, "notifications"), where("userId", "==", firebaseUser.uid));
          const unsubscribeNotifications = onSnapshot(qNotifications, (snapshot) => {
            const notificationsData: Notification[] = [];
            snapshot.forEach((doc) => {
              notificationsData.push({ id: doc.id, ...doc.data() } as Notification);
            });
            setNotifications(notificationsData);
          });

          // Subscribe to leaderboard
          const qLeaderboard = query(collection(db, "leaderboard"));
          const unsubscribeLeaderboard = onSnapshot(qLeaderboard, (snapshot) => {
            const leaderboardData: LeaderboardEntry[] = [];
            snapshot.forEach((doc) => {
              leaderboardData.push({ ...doc.data() } as LeaderboardEntry);
            });
            setLeaderboard(leaderboardData);
          });

          setLoading(false);
          return () => {
            unsubscribeSemesters();
            unsubscribeNotifications();
            unsubscribeLeaderboard();
          };
        }
      } else {
        setUser(null);
        setSemesters([]);
        setNotifications([]);
        setLoading(false);
      }
    });

    return unsubscribeAuth;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const register = useCallback(async (data: Partial<User> & { email: string; password: string }) => {
    const result = await createUserWithEmailAndPassword(auth, data.email, data.password);
    const firebaseUser = result.user;

    // Send email verification
    await sendEmailVerification(firebaseUser);

    // Create user document in Firestore
    const newUser: Omit<User, "id"> = {
      email: data.email,
      displayName: data.displayName || "New Student",
      university: data.university || "",
      faculty: data.faculty || "",
      department: data.department || "",
      level: data.level || "100",
      matricNumber: data.matricNumber || "",
      photoURL: "",
      role: "student",
      participateInLeaderboard: false,
      targetCGPA: 4.0,
      targetGPA: 4.0,
      anonymousId: generateAnonymousId(),
      emailVerified: false,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "users", firebaseUser.uid), newUser);
  }, []);

  const updateUser = useCallback(async (data: Partial<User>) => {
    if (!user) return;
    await updateDoc(doc(db, "users", user.id), data);
    setUser((prev) => prev ? { ...prev, ...data } : null);
  }, [user]);

  const addSemester = useCallback(async (semester: Omit<Semester, "id" | "userId" | "courses" | "createdAt">) => {
    if (!user) return;
    const newSemester: Omit<Semester, "id"> = {
      ...semester,
      userId: user.id,
      courses: [],
      createdAt: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, "semesters"), newSemester);
  }, [user]);

  const updateSemester = useCallback(async (id: string, data: Partial<Semester>) => {
    await updateDoc(doc(db, "semesters", id), data);
  }, []);

  const deleteSemester = useCallback(async (id: string) => {
    await deleteDoc(doc(db, "semesters", id));
  }, []);

  const addCourse = useCallback(async (semesterId: string, course: Omit<Course, "id" | "semesterId">) => {
    const semesterDoc = await getDoc(doc(db, "semesters", semesterId));
    if (semesterDoc.exists()) {
      const semesterData = semesterDoc.data() as Semester;
      const newCourse: Course = {
        ...course,
        id: generateId(),
        semesterId,
      };
      await updateDoc(doc(db, "semesters", semesterId), {
        courses: [...semesterData.courses, newCourse],
      });
    }
  }, []);

  const updateCourse = useCallback(async (semesterId: string, courseId: string, data: Partial<Course>) => {
    const semesterDoc = await getDoc(doc(db, "semesters", semesterId));
    if (semesterDoc.exists()) {
      const semesterData = semesterDoc.data() as Semester;
      const updatedCourses = semesterData.courses.map((c) => 
        c.id === courseId ? { ...c, ...data } : c
      );
      await updateDoc(doc(db, "semesters", semesterId), {
        courses: updatedCourses,
      });
    }
  }, []);

  const deleteCourse = useCallback(async (semesterId: string, courseId: string) => {
    const semesterDoc = await getDoc(doc(db, "semesters", semesterId));
    if (semesterDoc.exists()) {
      const semesterData = semesterDoc.data() as Semester;
      const updatedCourses = semesterData.courses.filter((c) => c.id !== courseId);
      await updateDoc(doc(db, "semesters", semesterId), {
        courses: updatedCourses,
      });
    }
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    await updateDoc(doc(db, "notifications", id), { read: true });
  }, []);

  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <AppContext.Provider
      value={{
        user, semesters, leaderboard, notifications, isAuthenticated: !!user,
        darkMode, login, loginWithGoogle, logout, register, updateUser,
        addSemester, updateSemester, deleteSemester,
        addCourse, updateCourse, deleteCourse,
        markNotificationRead, toggleDarkMode,
        cgpa, totalUnits, totalCourses,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

