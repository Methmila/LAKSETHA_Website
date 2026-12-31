import { format, isValid, parseISO } from "date-fns";

import { contact } from "@/data/clinicData";

/** Sri Lankan phone normalization shared by tel:, wa.me and admin-facing links. */
export function normalizeSriLankanPhone(raw?: string | null): string {
  const digits = (raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10 && digits.startsWith("0")) {
    return `94${digits.slice(1)}`;
  }
  return digits;
}

/** Builds a wa.me link that opens WhatsApp with the message already typed. */
export function whatsappUrl(
  message: string,
  number: string = contact.whatsappNumber,
): string {
  return `https://wa.me/${normalizeSriLankanPhone(number)}?text=${encodeURIComponent(message)}`;
}

/** "2026-12-03" -> "Thursday, 3 December 2026" */
export function formatBookingDate(isoDate: string): string {
  const date = parseISO(isoDate);
  return isValid(date) ? format(date, "EEEE, d MMMM yyyy") : isoDate;
}

export function buildChannelingMessage(details: {
  patientName: string;
  centerName: string;
  doctorName: string;
  specialty: string;
  date: string;
}): string {
  return [
    "*Doctor Channeling Request*",
    contact.name,
    "",
    `Patient name: ${details.patientName}`,
    `Channeling center: ${details.centerName}`,
    `Doctor: ${details.doctorName}`,
    `Specialty: ${details.specialty}`,
    `Preferred date: ${details.date}`,
    "",
    "Please confirm the appointment and available time. Thank you.",
  ].join("\n");
}

export function buildTestMessage(details: {
  patientName: string;
  location: string;
  testName: string;
  date: string;
}): string {
  return [
    "*Diagnostic / Blood Test Request*",
    contact.name,
    "",
    `Patient name: ${details.patientName}`,
    `Center : ${details.location}`,
    `Required test: ${details.testName}`,
    `Preferred date: ${details.date}`,
    "",
    "Please confirm the booking and any preparation needed. Thank you.",
  ].join("\n");
}

export function buildHomeVisitMessage(details: {
  patientName: string;
  patientPhone: string;
  nearestCenter: string;
  testName: string;
  date: string;
  homeAddress: string;
  locationUrl: string;
}): string {
  return [
    "*Home Visit Blood Collection Request*",
    contact.name,
    "",
    `Service type: Home Visit Blood Collection`,
    `Nearest Center: ${details.nearestCenter}`,
    `Travel charge: Rs. 120 per 1 km from nearest center`,
    `Patient name: ${details.patientName}`,
    details.patientPhone ? `Phone: ${details.patientPhone}` : null,
    `Required test: ${details.testName}`,
    `Preferred date: ${details.date}`,
    details.homeAddress
      ? `Home address / landmark: ${details.homeAddress}`
      : null,
    details.locationUrl ? `Google Maps location: ${details.locationUrl}` : null,
    "",
    "Please confirm availability and the final travel charge. Thank you.",
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}

export function generalInquiryMessage(): string {
  return `Hello ${contact.name}, I would like to make an inquiry.`;
}

export function centerInquiryMessage(centerName: string, city: string): string {
  return `Hello ${contact.name}, I would like to inquire about your ${centerName} in ${city}.`;
}
