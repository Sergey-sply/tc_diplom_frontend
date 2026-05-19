export type Role = 'client' | 'trainer' | 'admin' | string;

export interface JwtPayload {
  sub: string;
  roles?: Role[];
  exp?: number;
  iat?: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
}

export interface ArticleRead {
  id: number;
  title: string;
  summary?: string | null;
  content: string;
  is_published: boolean;
  published_at?: string | null;
  created: string;
  updated?: string | null;
}

export interface ArticleCreate {
  title: string;
  summary?: string | null;
  content: string;
  is_published?: boolean;
}

export interface ArticleUpdate {
  title?: string | null;
  summary?: string | null;
  content?: string | null;
  is_published?: boolean | null;
}

export interface NotificationRead {
  id: number;
  title: string;
  message: string;
  kind: string;
  payload?: Record<string, unknown> | null;
  is_read: boolean;
  read_at?: string | null;
  created: string;
}

export interface NotificationCounters {
  total: number;
  unread: number;
}

export interface CourseShortRead {
  id: number;
  name: string;
  description?: string | null;
  session_count: number;
  is_active: boolean;
}

export interface CourseStepRead {
  id: number;
  sequence_no: number;
  activity_id: number;
  activity_name: string;
  title?: string | null;
  notes?: string | null;
}

export interface CourseRead extends CourseShortRead {
  steps: CourseStepRead[];
}

export interface ClientProfileRead {
  id: number;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  email: string;
  birth_date?: string | null;
  phone?: string | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  medical_notes?: string | null;
  active_courses: string[];
}

export interface QuestionnaireRead {
  client_id: number;
  birth_date?: string | null;
  phone?: string | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  medical_notes?: string | null;
  additional_data?: Record<string, unknown> | null;
}

export interface QuestionnaireUpsert {
  birth_date?: string | null;
  phone?: string | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  medical_notes?: string | null;
  additional_data?: Record<string, unknown> | null;
}

export interface EnrollmentRead {
  id: number;
  client_id: number;
  course_id: number;
  course_name: string;
  start_date: string;
  end_date?: string | null;
  status: string;
}

export interface EnrollCourseRequest {
  course_id: number;
  start_date?: string | null;
}

export interface PlanItemRead {
  id: number;
  enrollment_id: number;
  sequence_no: number;
  activity_id: number;
  activity_name: string;
  step_title?: string | null;
  planned_starts_at: string;
  planned_ends_at: string;
  attendance_status: string;
  trainer_id: number;
  trainer_name: string;
  slot_id: number;
}

export interface NormativeHistoryPoint {
  plan_item_id: number | null;
  course_id: number;
  course_name: string;
  recorded_at: string;
  normative_id: number;
  normative_name: string;
  unit?: string | null;
  numeric_value?: number | null;
  text_value?: string | null;
  passed?: boolean | null;
}

export interface TrainerRead {
  id: number;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  bio?: string | null;
  image?: string | null;
  experience_years: number;
}

export interface TrainerUpdate {
  bio?: string | null;
  experience_years?: number | null;
}

export interface TrainingSlotRead {
  id: number;
  activity_id: number;
  activity_name: string;
  trainer_id: number;
  trainer_name: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  current_load: number;
  status: string;
}

export interface TrainingSlotAttendeeRead {
  plan_item_id: number;
  enrollment_id: number;
  client_id: number;
  client_name: string;
  course_name: string;
  attendance_status: string;
}

export interface TrainerWeekSlotRead extends TrainingSlotRead {
  attendees: TrainingSlotAttendeeRead[];
}

export interface ActivityRead {
  id: number;
  name: string;
  description?: string | null;
  duration_minutes: number;
  max_group_size: number;
  is_assessment: boolean;
  is_active: boolean;
}

export interface ActivityCreate {
  name: string;
  description?: string | null;
  duration_minutes: number;
  max_group_size: number;
  is_assessment?: boolean;
  is_active?: boolean;
}

export interface NormativeRead {
  id: number;
  name: string;
  unit?: string | null;
  value_type: string;
  description?: string | null;
  better_high: boolean;
}

export interface NormativeCreate {
  name: string;
  unit?: string | null;
  value_type?: string;
  description?: string | null;
  better_high?: boolean;
}

export interface CourseStepCreate {
  activity_id: number;
  title?: string | null;
  notes?: string | null;
}

export interface CourseCreate {
  name: string;
  description?: string | null;
  is_active?: boolean;
  steps: CourseStepCreate[];
}

export interface TrainerCreate {
  user_id: number;
  bio?: string | null;
  experience_years?: number;
}

export interface WeeklyScheduleSlotCreate {
  activity_id: number;
  trainer_id: number;
  starts_at: string;
  ends_at: string;
  capacity?: number | null;
  status?: string;
}

export interface DuplicateWeekScheduleRequest {
  source_week_start: string;
  target_week_start: string;
}

export interface DuplicateWeekScheduleResult {
  created_ids: number[];
  created_count: number;
  skipped_count: number;
}

export interface AttendanceMarkRequest {
  attendance_status: string;
  notes?: string | null;
}

export interface NormativeValueInput {
  normative_id: number;
  numeric_value?: number | null;
  text_value?: string | null;
  passed?: boolean | null;
}

export interface RecordNormativeResultsRequest {
  client_id: number;
  notes?: string | null;
  results: NormativeValueInput[];
}
