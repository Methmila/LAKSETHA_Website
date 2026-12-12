import { useEffect, useState } from "react";
import { contact } from "@/data/clinicData";
import { supabase } from "./supabase";

export interface SiteSettings {
  id: string;
  emergency_hotline: string;
  whatsapp_number: string;
  email: string;
  hours_weekday_label: string;
  hours_weekday_value: string;
  hours_weekend_label: string;
  hours_weekend_value: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  tiktok_url: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: "default",
  emergency_hotline: contact.emergencyHotline,
  whatsapp_number: contact.whatsappNumber,
  email: contact.email,
  hours_weekday_label: contact.workingHours[0]?.label || "Monday – Saturday",
  hours_weekday_value: contact.workingHours[0]?.value || "6:30 AM – 8:00 PM",
  hours_weekend_label: contact.workingHours[1]?.label || "Sunday & Poya days",
  hours_weekend_value: contact.workingHours[1]?.value || "7:00 AM – 1:00 PM",
  facebook_url: contact.socialLinks.facebook,
  instagram_url: contact.socialLinks.instagram,
  youtube_url: contact.socialLinks.youtube,
  tiktok_url: contact.socialLinks.tiktok,
};

let cachedSettings: SiteSettings | null = null;
const listeners = new Set<(settings: SiteSettings) => void>();

function notifyListeners(next: SiteSettings) {
  cachedSettings = next;
  listeners.forEach((fn) => fn(next));
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) {
    return cachedSettings ?? DEFAULT_SITE_SETTINGS;
  }

  const merged: SiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...data,
  };
  notifyListeners(merged);
  return merged;
}

export async function saveSiteSettings(updates: Partial<SiteSettings>): Promise<void> {
  const payload = {
    ...(cachedSettings ?? DEFAULT_SITE_SETTINGS),
    ...updates,
    id: "default",
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });

  if (error) throw error;
  notifyListeners(payload);
}

export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(
    cachedSettings ?? DEFAULT_SITE_SETTINGS,
  );

  useEffect(() => {
    listeners.add(setSettings);
    fetchSiteSettings().then((data) => setSettings(data)).catch(() => {});
    return () => {
      listeners.delete(setSettings);
    };
  }, []);

  return settings;
}