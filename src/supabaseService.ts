import { createClient } from '@supabase/supabase-js';
import {
  ClassInfo,
  Student,
  Schedule,
  Assignment,
  LearningResource,
  Assessment,
  ParentMessage,
  ClassPhoto,
  ClassVideo,
  UserAccount
} from './types';

// Tránh lỗi khi chạy trên các môi trường không cấu hình env cụ thể (AI Studio preview)
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://ocisvdmpstzhwpxdnhua.supabase.co';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9jaXN2ZG1wc3R6aHdweGRuaHVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwNDQ4ODUsImV4cCI6MjA5NzYyMDg4NX0.h2mIj13SNpOGTWTPLOYFOQlMqrjo9T8zn7DLmURM3Dk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tránh lỗi tràn số (overflow) PostgreSQL INT với Date.now()
export function generateSafeId(): number {
  return Math.floor(Math.random() * 1000000000) + 1;
}

// ==========================================
// MAPPERS: CamelCase <-> snake_case
// ==========================================

export function mapClassToDb(c: ClassInfo) {
  return {
    id: c.id,
    name: c.name,
    students_count: c.studentsCount,
    room: c.room
  };
}

export function mapClassFromDb(row: any): ClassInfo {
  return {
    id: row.id,
    name: row.name,
    studentsCount: row.students_count ?? 0,
    room: row.room
  };
}

export function mapStudentToDb(s: Student) {
  return {
    id: s.id,
    name: s.name,
    code: s.code,
    seat: s.seat,
    row: s.row,
    col: s.col,
    status: s.status,
    stars: s.stars,
    class_id: s.classId,
    pc_status: s.pc_status
  };
}

export function mapStudentFromDb(row: any): Student {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    seat: row.seat,
    row: row.row,
    col: row.col,
    status: row.status as any,
    stars: row.stars ?? 0,
    classId: row.class_id,
    pc_status: row.pc_status as any
  };
}

export function mapScheduleToDb(s: Schedule) {
  return {
    id: s.id,
    class_id: s.classId,
    type: s.type,
    title: s.title,
    date: s.date,
    time: s.time,
    room: s.room
  };
}

export function mapScheduleFromDb(row: any): Schedule {
  return {
    id: row.id,
    classId: row.class_id,
    type: row.type as any,
    title: row.title,
    date: row.date,
    time: row.time,
    room: row.room
  };
}

export function mapAssignmentToDb(a: Assignment) {
  return {
    id: a.id,
    title: a.title,
    type: a.type,
    due: a.due,
    max_points: a.maxPoints,
    done: a.done,
    score: a.score !== undefined ? a.score : null
  };
}

export function mapAssignmentFromDb(row: any): Assignment {
  return {
    id: row.id,
    title: row.title,
    type: row.type as any,
    due: row.due,
    maxPoints: row.max_points ?? 10,
    done: row.done ?? false,
    score: row.score !== null ? row.score : undefined
  };
}

export function mapResourceToDb(r: LearningResource) {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    url: r.url ?? null,
    downloads: r.downloads ?? 0,
    is_new: r.isNew ?? false
  };
}

export function mapResourceFromDb(row: any): LearningResource {
  return {
    id: row.id,
    type: row.type as any,
    title: row.title,
    url: row.url || undefined,
    downloads: row.downloads ?? undefined,
    isNew: row.is_new ?? undefined
  };
}

export function mapAssessmentToDb(a: Assessment) {
  return {
    id: a.id,
    student_id: a.studentId,
    term: a.term,
    score: Number(a.score),
    comment: a.comment,
    parent_signed: a.parentSigned
  };
}

export function mapAssessmentFromDb(row: any): Assessment {
  return {
    id: row.id,
    studentId: row.student_id,
    term: row.term as any,
    score: Number(row.score),
    comment: row.comment,
    parentSigned: row.parent_signed ?? false
  };
}

export function mapParentMessageToDb(m: ParentMessage) {
  return {
    id: m.id,
    parent_name: m.parentName,
    date: m.date,
    msg: m.msg,
    student_name: m.studentName ?? null
  };
}

export function mapParentMessageFromDb(row: any): ParentMessage {
  return {
    id: row.id,
    parentName: row.parent_name,
    date: row.date,
    msg: row.msg,
    studentName: row.student_name || undefined
  };
}

export function mapClassPhotoToDb(p: ClassPhoto) {
  return {
    id: p.id,
    title: p.title,
    author: p.author,
    url: p.url,
    likes: p.likes
  };
}

export function mapClassPhotoFromDb(row: any): ClassPhoto {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    url: row.url,
    likes: row.likes ?? 0
  };
}

export function mapClassVideoToDb(v: ClassVideo) {
  return {
    id: v.id,
    title: v.title,
    author: v.author,
    duration: v.duration,
    views: v.views
  };
}

export function mapClassVideoFromDb(row: any): ClassVideo {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    duration: row.duration,
    views: row.views ?? 0
  };
}

export function mapUserAccountToDb(u: UserAccount) {
  return {
    username: u.username,
    role: u.role,
    full_name: u.fullName,
    student_id: u.studentId ?? null,
    target_class_id: u.targetClassId ?? null
  };
}

export function mapUserAccountFromDb(row: any): UserAccount {
  return {
    username: row.username,
    role: row.role as any,
    fullName: row.full_name,
    studentId: row.student_id !== null ? row.student_id : undefined,
    targetClassId: row.target_class_id !== null ? row.target_class_id : undefined
  };
}

// ==========================================
// DB OPERATIONS: FETCH & UPSERT & DELETE
// ==========================================

export async function fetchAllData() {
  try {
    const [
      classesRes,
      studentsRes,
      schedulesRes,
      assignmentsRes,
      resourcesRes,
      assessmentsRes,
      messagesRes,
      photosRes,
      videosRes,
      accountsRes
    ] = await Promise.all([
      supabase.from('classes').select('*'),
      supabase.from('students').select('*'),
      supabase.from('schedules').select('*'),
      supabase.from('assignments').select('*'),
      supabase.from('resources').select('*'),
      supabase.from('assessments').select('*'),
      supabase.from('parent_messages').select('*'),
      supabase.from('class_photos').select('*'),
      supabase.from('class_videos').select('*'),
      supabase.from('user_accounts').select('*')
    ]);

    return {
      classes: classesRes.data ? classesRes.data.map(mapClassFromDb) : null,
      students: studentsRes.data ? studentsRes.data.map(mapStudentFromDb) : null,
      schedules: schedulesRes.data ? schedulesRes.data.map(mapScheduleFromDb) : null,
      assignments: assignmentsRes.data ? assignmentsRes.data.map(mapAssignmentFromDb) : null,
      resources: resourcesRes.data ? resourcesRes.data.map(mapResourceFromDb) : null,
      assessments: assessmentsRes.data ? assessmentsRes.data.map(mapAssessmentFromDb) : null,
      parentMessages: messagesRes.data ? messagesRes.data.map(mapParentMessageFromDb) : null,
      classPhotos: photosRes.data ? photosRes.data.map(mapClassPhotoFromDb) : null,
      classVideos: videosRes.data ? videosRes.data.map(mapClassVideoFromDb) : null,
      accounts: accountsRes.data ? accountsRes.data.map(mapUserAccountFromDb) : null,
      error: classesRes.error || studentsRes.error || schedulesRes.error || assignmentsRes.error || resourcesRes.error || assessmentsRes.error || messagesRes.error || photosRes.error || videosRes.error || accountsRes.error ? "Đã xảy ra một số lỗi nhỏ trong việc tải dữ liệu từ Supabase" : null
    };
  } catch (err) {
    console.warn("Supabase fetch connection error:", err);
    return {
      classes: null,
      students: null,
      schedules: null,
      assignments: null,
      resources: null,
      assessments: null,
      parentMessages: null,
      classPhotos: null,
      classVideos: null,
      accounts: null,
      error: "Không thể kết nối với máy chủ Supabase. Đang chuyển sang Chế độ Local Offline."
    };
  }
}

// Generic upsert function
export async function dbUpsert(table: string, data: any) {
  try {
    const { error } = await supabase.from(table).upsert(data);
    if (error) console.error(`Error saving to ${table}:`, error);
    return !error;
  } catch (err) {
    console.error(`Exception saving to ${table}:`, err);
    return false;
  }
}

// Generic delete function
export async function dbDelete(table: string, idVal: any, keyColumn: string = 'id') {
  try {
    const { error } = await supabase.from(table).delete().eq(keyColumn, idVal);
    if (error) console.error(`Error deleting from ${table}:`, error);
    return !error;
  } catch (err) {
    console.error(`Exception deleting from ${table}:`, err);
    return false;
  }
}
