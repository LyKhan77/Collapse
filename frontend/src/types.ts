export type Mode = "video" | "audio" | "video_only" | "thumb";

export interface HealthResponse {
  status: string;
  auth_required: boolean;
  authenticated: boolean;
  version?: string;
  ytdlp_version?: string;
  latest_ytdlp_version?: string | null;
  update_available?: boolean;
  engine_status?: "healthy" | "degraded";
}

export interface InspectMedia {
  inspect_id: string;
  url: string;
  site: string;
  video_id: string;
  title: string;
  uploader: string;
  duration: number;
  source_spec: string;
  resolutions: string[];
  thumbnail_url: string;
  preview_kind: "youtube" | "proxy" | "none";
}

export interface JobItem {
  id: string;
  url: string;
  site: string;
  title: string;
  mode: "video" | "audio" | "video_only";
  format: string;
  quality: string;
  trim_start: number | null;
  trim_end: number | null;
  embed_metadata: number;
  status: "queued" | "downloading" | "encoding" | "ready" | "failed" | "cancelled";
  progress: number;
  speed: string | null;
  eta: number | null;
  file_name: string | null;
  file_size: number | null;
  error_code: string | null;
  error_message: string | null;
  created_at: number;
  completed_at: number | null;
  expires_at: number | null;
}

export interface StorageSummary {
  used_bytes: number;
  quota_bytes: number;
  ttl_hours: number;
}

export interface ServerSettings {
  ttl_hours: number;
  max_jobs: number;
  cookies_configured: boolean;
  storage_used_bytes: number;
  storage_quota_bytes: number;
}

export interface EngineStatus {
  installed_version: string;
  latest_version: string | null;
  update_available: boolean;
  last_checked_at: number | null;
  engine_status: "healthy" | "degraded";
  consecutive_failures: number;
  last_success_at: number | null;
  stats_7d: { total: number; succeeded: number; failed: number };
  overlay_active: boolean;
  self_update_enabled: boolean;
}
