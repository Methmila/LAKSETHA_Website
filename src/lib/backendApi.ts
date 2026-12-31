import {
  supabase,
  type Booking,
  type BookingStatus,
  type BookingType,
  type Center,
  type DiagnosticTest,
  type Doctor,
  type DoctorSchedule,
  type NewsPost,
} from "./supabase";
import { normalizeSriLankanPhone } from "./whatsapp";

// ==========================================
// PUBLIC READ OPERATIONS
// ==========================================

export async function fetchCenters(): Promise<Center[]> {
  const { data, error } = await supabase
    .from("centers")
    .select("*")
    .order("name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function fetchDoctorsWithSchedules(): Promise<Doctor[]> {
  const { data, error } = await supabase
    .from("doctors")
    .select(
      `
      *,
      doctor_schedules (
        id,
        doctor_id,
        center_id,
        day_of_week,
        start_time,
        end_time,
        notes,
        is_active,
        center:centers ( id, name, city )
      )
    `,
    )
    .order("name", { ascending: true });
  if (error) throw error;
  return (data as Doctor[]) ?? [];
}

export async function fetchDiagnosticTests(): Promise<DiagnosticTest[]> {
  const { data, error } = await supabase
    .from("diagnostic_tests")
    .select("*")
    .order("category", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

// ==========================================
// BOOKING PERSISTENCE + WHATSAPP BUILDER
// ==========================================

export interface CreateBookingInput {
  booking_type: BookingType;
  patient_name: string;
  patient_phone?: string | undefined;
  center_id?: string | null | undefined;
  center_name?: string | undefined;
  center_whatsapp?: string | undefined;
  is_home_visit?: boolean | undefined;
  nearest_center_id?: string | null | undefined;
  nearest_center_name?: string | null | undefined;
  home_address?: string | null | undefined;
  location_url?: string | null | undefined;
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
  doctor_id?: string | null | undefined;
  doctor_name?: string | undefined;
  test_id?: string | null | undefined;
  test_name?: string | undefined;
  preferred_date: string;
  notes?: string | undefined;
}

function generateReferenceCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `LKS-${randomDigits}`;
}

export async function submitBookingAndGetWhatsAppUrl(
  input: CreateBookingInput,
): Promise<{
  referenceCode: string;
  whatsappUrl: string | null;
}> {
  const referenceCode = generateReferenceCode();
  const isHomeVisit = Boolean(input.is_home_visit);

  const { error } = await supabase.from("bookings").insert({
    reference_code: referenceCode,
    booking_type: input.booking_type,
    patient_name: input.patient_name.trim(),
    patient_phone: input.patient_phone?.trim() || null,
    center_id: isHomeVisit ? null : input.center_id || null,
    is_home_visit: isHomeVisit,
    nearest_center_id: isHomeVisit ? input.nearest_center_id || null : null,
    nearest_center_name: isHomeVisit ? input.nearest_center_name || null : null,
    home_address: isHomeVisit ? input.home_address?.trim() || null : null,
    location_url: isHomeVisit ? input.location_url?.trim() || null : null,
    latitude: isHomeVisit ? (input.latitude ?? null) : null,
    longitude: isHomeVisit ? (input.longitude ?? null) : null,
    doctor_id:
      input.booking_type === "channeling" ? input.doctor_id || null : null,
    test_id: input.booking_type === "test" ? input.test_id || null : null,
    preferred_date: input.preferred_date,
    notes: input.notes?.trim() || null,
  });

  if (error) throw error;

  const targetNumber = normalizeSriLankanPhone(input.center_whatsapp);

  const lines = [
    `*Laksetha Diagnostic Service - New Request*`,
    `Ref ID: *${referenceCode}*`,
    `Type: ${input.booking_type === "channeling" ? "Doctor Channeling" : "Diagnostic / Blood Test"}`,
    `Patient: ${input.patient_name}`,
    input.patient_phone ? `Phone: ${input.patient_phone}` : null,
    isHomeVisit
      ? `Location: Home Visit Blood Collection`
      : input.center_name
        ? `Center: ${input.center_name}`
        : null,
    isHomeVisit && input.nearest_center_name
      ? `Nearest Center: ${input.nearest_center_name}`
      : null,
    isHomeVisit ? `Travel charge: Rs. 120 per 1 km from nearest center` : null,
    isHomeVisit && input.home_address
      ? `Home address / landmark: ${input.home_address}`
      : null,
    isHomeVisit && input.location_url
      ? `Google Maps location: ${input.location_url}`
      : null,
    input.doctor_name ? `Doctor: ${input.doctor_name}` : null,
    input.test_name ? `Test: ${input.test_name}` : null,
    `Preferred Date: ${input.preferred_date}`,
    input.notes ? `Notes: ${input.notes}` : null,
  ].filter(Boolean);

  const whatsappUrl = targetNumber
    ? `https://wa.me/${targetNumber}?text=${encodeURIComponent(lines.join("\n"))}`
    : null;
  return { referenceCode, whatsappUrl };
}

// ==========================================
// ADMIN AUTH & MANAGEMENT OPERATIONS
// ==========================================

export async function signInStaff(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;

  const { data: staffRecord, error: staffError } = await supabase
    .from("staff_users")
    .select("*")
    .eq("user_id", data.user.id)
    .single();

  if (staffError || !staffRecord) {
    await supabase.auth.signOut();
    throw new Error("This account is not authorized as Laksetha staff.");
  }
  return staffRecord;
}

export async function signOutStaff() {
  await supabase.auth.signOut();
}

export async function fetchAllBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      `
      *,
      center:centers(name),
      doctor:doctors(name, specialty),
      test:diagnostic_tests(name)
    `,
    )
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Booking[]) ?? [];
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  const updates: Record<string, any> = {
    status,
    completed_at: status === "completed" ? new Date().toISOString() : null,
    is_archived: false,
  };
  const { error } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", id);
  if (error) throw error;
}

export async function updateBooking(
  id: string,
  updates: Partial<Booking> & Record<string, any>,
) {
  const payload: Record<string, any> = { ...updates };
  if (updates.status) {
    payload["completed_at"] =
      updates.status === "completed" ? new Date().toISOString() : null;
    payload["is_archived"] = false;
  }
  const { error } = await supabase
    .from("bookings")
    .update(payload)
    .eq("id", id);
  if (error) throw error;
}

export async function archiveExpiredCompletedBookings() {
  const oneHourAgoIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  await supabase
    .from("bookings")
    .update({ is_archived: true })
    .eq("status", "completed")
    .eq("is_archived", false)
    .lt("completed_at", oneHourAgoIso);

  await supabase
    .from("bookings")
    .update({ is_archived: true })
    .eq("status", "completed")
    .eq("is_archived", false)
    .is("completed_at", null)
    .lt("created_at", oneHourAgoIso);
}

export async function saveCenter(center: Partial<Center>) {
  const { error } = center.id
    ? await supabase.from("centers").update(center).eq("id", center.id)
    : await supabase.from("centers").insert(center);
  if (error) throw error;
}

export async function deleteCenter(id: string) {
  const { error } = await supabase.from("centers").delete().eq("id", id);
  if (error) throw error;
}

export async function saveDoctor(doctor: Partial<Doctor>) {
  const { doctor_schedules: _ignored, ...payload } = doctor;
  const { error } = payload.id
    ? await supabase.from("doctors").update(payload).eq("id", payload.id)
    : await supabase.from("doctors").insert(payload);
  if (error) throw error;
}

export async function deleteDoctor(id: string) {
  const { error } = await supabase.from("doctors").delete().eq("id", id);
  if (error) throw error;
}

export async function saveSchedule(schedule: Partial<DoctorSchedule>) {
  const { error } = schedule.id
    ? await supabase
        .from("doctor_schedules")
        .update(schedule)
        .eq("id", schedule.id)
    : await supabase.from("doctor_schedules").insert(schedule);
  if (error) throw error;
}

export async function deleteSchedule(id: string) {
  const { error } = await supabase
    .from("doctor_schedules")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function saveDiagnosticTest(test: Partial<DiagnosticTest>) {
  const { error } = test.id
    ? await supabase.from("diagnostic_tests").update(test).eq("id", test.id)
    : await supabase.from("diagnostic_tests").insert(test);
  if (error) throw error;
}

export async function deleteDiagnosticTest(id: string) {
  const { error } = await supabase
    .from("diagnostic_tests")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// ==========================================
// NEWS & COMPANY GALLERY OPERATIONS
// ==========================================

export async function fetchNewsPosts(): Promise<NewsPost[]> {
  const { data, error } = await supabase
    .from("news_posts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as NewsPost[]) ?? [];
}

export async function saveNewsPost(post: Partial<NewsPost>) {
  const { error } = post.id
    ? await supabase.from("news_posts").update(post).eq("id", post.id)
    : await supabase.from("news_posts").insert(post);
  if (error) throw error;
}

export async function deleteNewsPost(id: string) {
  const { error } = await supabase.from("news_posts").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadNewsImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `posts/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from("news-images")
    .upload(filePath, file, { cacheControl: "3600", upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from("news-images").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function uploadNewsVideo(file: File): Promise<string> {
  if (file.size > 50 * 1024 * 1024) {
    throw new Error("Video is too large. Maximum size is 50 MB.");
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
  const filePath = `posts/videos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from("news-images")
    .upload(filePath, file, { cacheControl: "3600", upsert: false });

  if (error) {
    throw new Error(
      `${error.message}. The news-images bucket must allow video/mp4, video/webm and video/quicktime.`,
    );
  }

  const { data } = supabase.storage.from("news-images").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function uploadDoctorImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `profiles/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from("doctor-images")
    .upload(filePath, file, { cacheControl: "3600", upsert: false });

  if (error) throw error;

  const { data } = supabase.storage
    .from("doctor-images")
    .getPublicUrl(filePath);
  return data.publicUrl;
}
