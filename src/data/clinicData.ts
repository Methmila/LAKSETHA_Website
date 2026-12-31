/**
 * Laksetha Diagnostic Service — all editable site content lives in this file.
 *
 * To update the site, edit the lists below:
 *   - `contact`         main hotline, WhatsApp number, email and working hours
 *   - `centers`         branches (channeling centers, diagnostic labs and blood collection points)
 *   - `doctors`         visiting doctors and their channeling timetables
 *   - `testCategories`  diagnostic tests, grouped by category
 *
 * Nothing else needs to change: filters, cards and the WhatsApp booking form
 * are all built from this data.
 */

export type CenterType = "channeling" | "collection" | "both" | "diagnostic";

export type Day =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export const DAYS: { id: Day; label: string; short: string }[] = [
  { id: "monday", label: "Monday", short: "Mon" },
  { id: "tuesday", label: "Tuesday", short: "Tue" },
  { id: "wednesday", label: "Wednesday", short: "Wed" },
  { id: "thursday", label: "Thursday", short: "Thu" },
  { id: "friday", label: "Friday", short: "Fri" },
  { id: "saturday", label: "Saturday", short: "Sat" },
  { id: "sunday", label: "Sunday", short: "Sun" },
];

export const CENTER_TYPE_LABELS: Record<CenterType, string> = {
  both: "Channeling & Lab",
  channeling: "Channeling Center",
  collection: "Blood Collection Point",
  diagnostic: "Diagnostic Lab",
};

/* -------------------------------------------------------------------------- */
/* Contact details                                                            */
/* -------------------------------------------------------------------------- */

export const contact = {
  name: "Laksetha Diagnostic Service",
  /** WhatsApp number in international format, digits only (no +, spaces or leading 0). */
  whatsappNumber: "94716904455",
  emergencyHotline: "+94 71 448 8862",
  email: "laksethawariyapola@gmail.com",
  workingHours: [
    { label: "Monday – Saturday", value: "6:30 AM – 8:00 PM" },
    { label: "Sunday & Poya days", value: "7:00 AM – 1:00 PM" },
  ],
  socialLinks: {
    facebook: "https://www.facebook.com/profile.php?id=61552007266113",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    tiktok: "https://tiktok.com",
  },
};

/* -------------------------------------------------------------------------- */
/* Centers & collection points                                                */
/* -------------------------------------------------------------------------- */

export interface Center {
  /** Short unique id, used in links and filters. Lowercase, no spaces. */
  id: string;
  name: string;
  type: CenterType;
  city: string;
  address: string;
  hours: string;
  /** Direct hotline, as it should be displayed. */
  phone: string;
  /** Google Maps link for this location. */
  mapsUrl: string;
  /** Optional: this branch's own WhatsApp number (digits only). Falls back to the main number. */
  whatsappNumber?: string;
}

export const centers: Center[] = [
  {
    id: "colombo-main",
    name: "Main Lab & Channeling Center",
    type: "channeling",
    city: "Colombo",
    address: "No. 00, Sample Road, Colombo 00",
    hours: "Daily 6:30 AM – 8:00 PM",
    phone: "+94 11 000 0001",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Colombo+Sri+Lanka",
  },
  {
    id: "kandy",
    name: "Channeling & Diagnostic Center",
    type: "channeling",
    city: "Kandy",
    address: "No. 00, Sample Street, Kandy",
    hours: "Mon – Sat 7:00 AM – 7:30 PM · Sun 7:00 AM – 1:00 PM",
    phone: "+94 81 000 0002",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kandy+Sri+Lanka",
  },
  {
    id: "galle",
    name: "Blood Sample Collection Point",
    type: "collection",
    city: "Galle",
    address: "No. 00, Sample Mawatha, Galle",
    hours: "Mon – Sat 6:30 AM – 12:30 PM",
    phone: "+94 91 000 0003",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Galle+Sri+Lanka",
  },
];

/* -------------------------------------------------------------------------- */
/* Visiting doctors & channeling timetables                                   */
/* -------------------------------------------------------------------------- */

export interface DoctorSession {
  /** Must match the `id` of a channeling center above. */
  centerId: string;
  days: Day[];
  /** Time slot as displayed, e.g. "4:00 PM – 6:30 PM". */
  time: string;
}

export interface Doctor {
  id: string;
  /** Full name with title, e.g. "Dr. Nimal Perera". */
  name: string;
  specialty: string;
  qualifications: string;
  gender?: "male" | "female" | undefined;
  imageUrl?: string | null | undefined;
  /** One entry per center and time slot. */
  sessions: DoctorSession[];
}

export const doctors: Doctor[] = [
  {
    id: "dr-nimal-perera",
    name: "Dr. Nimal Perera",
    specialty: "General Physician",
    qualifications: "MBBS, MD (Medicine)",
    sessions: [
      {
        centerId: "colombo-main",
        days: ["monday", "thursday"],
        time: "4:00 PM – 6:30 PM",
      },
      { centerId: "kandy", days: ["saturday"], time: "9:00 AM – 12:00 PM" },
    ],
  },
  {
    id: "dr-shanika-fernando",
    name: "Dr. Shanika Fernando",
    specialty: "Cardiologist",
    qualifications: "MBBS, MD, MRCP (UK)",
    sessions: [
      {
        centerId: "colombo-main",
        days: ["tuesday", "friday"],
        time: "5:00 PM – 7:30 PM",
      },
    ],
  },
  {
    id: "dr-kasun-jayawardena",
    name: "Dr. Kasun Jayawardena",
    specialty: "Pediatrician",
    qualifications: "MBBS, DCH, MD (Paediatrics)",
    sessions: [
      {
        centerId: "colombo-main",
        days: ["wednesday"],
        time: "4:30 PM – 7:00 PM",
      },
      {
        centerId: "kandy",
        days: ["monday", "friday"],
        time: "3:30 PM – 6:00 PM",
      },
    ],
  },
  {
    id: "dr-fathima-rizwan",
    name: "Dr. Fathima Rizwan",
    specialty: "Dermatologist",
    qualifications: "MBBS, MD (Dermatology)",
    sessions: [
      {
        centerId: "kandy",
        days: ["tuesday", "thursday"],
        time: "4:00 PM – 6:00 PM",
      },
    ],
  },
  {
    id: "dr-suresh-kumaran",
    name: "Dr. Suresh Kumaran",
    specialty: "ENT Surgeon",
    qualifications: "MBBS, MS (ORL), DOHNS",
    sessions: [
      {
        centerId: "colombo-main",
        days: ["saturday"],
        time: "10:00 AM – 1:00 PM",
      },
      { centerId: "kandy", days: ["wednesday"], time: "5:00 PM – 7:00 PM" },
    ],
  },
  {
    id: "dr-anoma-wickramasinghe",
    name: "Dr. Anoma Wickramasinghe",
    specialty: "Endocrinologist",
    qualifications: "MBBS, MD, MRCP (Endocrinology)",
    sessions: [
      {
        centerId: "colombo-main",
        days: ["sunday"],
        time: "8:30 AM – 11:30 AM",
      },
      { centerId: "kandy", days: ["saturday"], time: "2:00 PM – 4:30 PM" },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Diagnostic tests & services                                                */
/* -------------------------------------------------------------------------- */

export interface DiagnosticTest {
  id: string;
  name: string;
  /** Short patient-facing note, e.g. preparation needed. */
  note: string;
  code?: string | null;
  description?: string | null;
  preparation?: string | null;
  priceLkr?: number | null;
  homeVisitAvailable?: boolean;
}

export interface TestCategory {
  id: string;
  name: string;
  description: string;
  tests: DiagnosticTest[];
}

export const testCategories: TestCategory[] = [
  {
    id: "haematology",
    name: "Haematology",
    description: "Blood cell counts and markers of infection or anaemia.",
    tests: [
      { id: "fbc", name: "Full Blood Count (FBC)", note: "No fasting needed" },
      { id: "esr", name: "ESR", note: "No fasting needed" },
      {
        id: "blood-group",
        name: "Blood Grouping & Rh",
        note: "No fasting needed",
      },
    ],
  },
  {
    id: "diabetes",
    name: "Diabetes & Blood Sugar",
    description: "Screening and long-term monitoring of blood glucose.",
    tests: [
      {
        id: "fbs",
        name: "Fasting Blood Sugar (FBS)",
        note: "Fast for 8–10 hours",
      },
      {
        id: "ppbs",
        name: "Post-Prandial Blood Sugar (PPBS)",
        note: "2 hours after a meal",
      },
      { id: "hba1c", name: "HbA1c", note: "No fasting needed" },
    ],
  },
  {
    id: "heart",
    name: "Heart & Cholesterol",
    description: "Cholesterol and fat levels linked to heart health.",
    tests: [
      {
        id: "lipid-profile",
        name: "Lipid Profile",
        note: "Fast for 10–12 hours",
      },
      {
        id: "total-cholesterol",
        name: "Total Cholesterol",
        note: "No fasting needed",
      },
    ],
  },
  {
    id: "liver-kidney",
    name: "Liver & Kidney",
    description: "How well your liver and kidneys are working.",
    tests: [
      {
        id: "liver-profile",
        name: "Liver Profile (LFT)",
        note: "No fasting needed",
      },
      {
        id: "kidney-profile",
        name: "Kidney Profile (RFT)",
        note: "No fasting needed",
      },
      {
        id: "serum-creatinine",
        name: "Serum Creatinine",
        note: "No fasting needed",
      },
      {
        id: "ufr",
        name: "Urine Full Report (UFR)",
        note: "Morning sample preferred",
      },
    ],
  },
  {
    id: "thyroid",
    name: "Thyroid",
    description: "Hormone levels that control energy and metabolism.",
    tests: [
      {
        id: "thyroid-panel",
        name: "Thyroid Panel (TSH, FT3, FT4)",
        note: "No fasting needed",
      },
      { id: "tsh", name: "TSH", note: "No fasting needed" },
    ],
  },
];

/** Value used in the booking form when the patient wants a home visit. */
export const HOME_VISIT_ID = "home-visit";
export const HOME_VISIT_LABEL = "Home Visit (sample collected at your home)";

/* -------------------------------------------------------------------------- */
/* Fallback News & Company Gallery Photos (Used when DB has no posts yet)     */
/* -------------------------------------------------------------------------- */

export interface NewsItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  content?: string | null | undefined;
  imageUrl?: string | null | undefined;
  mediaType?: "image" | "video" | null | undefined;
  videoUrl?: string | null | undefined;
  isFeaturedPhoto?: boolean | undefined;
  isPinned?: boolean | undefined;
  createdAt: string;
}

export const fallbackNewsPosts: NewsItem[] = [
  {
    id: "welcome-laksetha",
    title: "Modern Automated Laboratory & Specialist Channeling Network",
    category: "Company News",
    summary:
      "Laksetha Diagnostic Service continues to expand accurate blood testing and specialist doctor channeling across our centers.",
    content:
      "Equipped with modern automated analyzers and experienced medical technologists, our laboratories ensure fast and reliable diagnostic reports alongside comfortable specialist channeling facilities.",
    imageUrl: "",
    isFeaturedPhoto: true,
    isPinned: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "home-visit-launch",
    title: "Home-Visit Blood Sample Collection Now Available",
    category: "Service Update",
    summary:
      "Book a qualified phlebotomist to collect blood samples safely from your home via WhatsApp.",
    content:
      "Elderly patients and busy families can now schedule morning fasting blood tests and routine panels from home with digital report delivery.",
    imageUrl: "",
    isFeaturedPhoto: false,
    isPinned: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "digital-reports",
    title: "Instant WhatsApp Lab Report Delivery Service",
    category: "Patient Care",
    summary:
      "Receive verified laboratory test reports directly on your mobile phone via WhatsApp without waiting in queues.",
    content:
      "Once your samples are analyzed and verified by our senior medical laboratory technologists, digital copies are sent straight to your WhatsApp.",
    imageUrl: "",
    isFeaturedPhoto: false,
    isPinned: true,
    createdAt: new Date().toISOString(),
  },
];
