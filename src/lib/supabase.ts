import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env["VITE_SUPABASE_URL"] as string) || "";
const supabaseAnonKey =
  (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string) || "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env");
}

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");

export type CenterType = "channeling" | "collection" | "both" | "diagnostic";
export type BookingType = "channeling" | "test";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type DoctorGender = "male" | "female";

export interface Center {
  id: string;
  name: string;
  type: CenterType;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  open_hours: string;
  maps_url: string | null;
  is_active: boolean;
}

export interface DoctorSchedule {
  id: string;
  doctor_id: string;
  center_id: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  notes: string | null;
  is_active: boolean;
  center?: Pick<Center, "id" | "name" | "city">;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualifications: string | null;
  gender: DoctorGender;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  doctor_schedules?: DoctorSchedule[];
}

export interface DiagnosticTest {
  id: string;
  name: string;
  category: string;
  description: string | null;
  preparation: string | null;
  price_lkr: number | null;
  home_visit_available: boolean;
  is_active: boolean;
}

export interface Booking {
  id: string;
  reference_code: string;
  booking_type: BookingType;
  patient_name: string;
  patient_phone: string | null;
  center_id: string | null;
  is_home_visit: boolean;
  nearest_center_id?: string | null;
  nearest_center_name?: string | null;
  home_address?: string | null;
  location_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  doctor_id: string | null;
  test_id: string | null;
  preferred_date: string;
  notes: string | null;
  status: BookingStatus;
  created_at: string;
  center?: { name: string } | null;
  doctor?: { name: string; specialty: string } | null;
  test?: { name: string } | null;
}

export interface NewsPost {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string | null;
  image_url: string | null;
  media_type: "image" | "video";
  video_url: string | null;
  is_featured_photo: boolean;
  is_pinned: boolean;
  is_published: boolean;
  created_at: string;
}
