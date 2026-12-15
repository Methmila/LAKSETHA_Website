import { format, isValid, parseISO } from "date-fns";

import { contact } from "@/data/clinicData";

/** Builds a wa.me link that opens WhatsApp with the message already typed. */
export function whatsappUrl(message: string, number: string = contact.whatsappNumber): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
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
    `Center / Home visit: ${details.location}`,
    `Required test: ${details.testName}`,
    `Preferred date: ${details.date}`,
    "",
    "Please confirm the booking and any preparation needed. Thank you.",
  ].join("\n");
}

export function generalInquiryMessage(): string {
  return `Hello ${contact.name}, I would like to make an inquiry.`;
}

export function centerInquiryMessage(centerName: string, city: string): string {
  return `Hello ${contact.name}, I would like to inquire about your ${centerName} in ${city}.`;
}
