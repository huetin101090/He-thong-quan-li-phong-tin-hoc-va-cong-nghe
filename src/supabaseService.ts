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
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://yihuaidnzmjljcrplarn.supabase.co';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpaHVhaWRuem1qbGpjcnBsYXJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5NzcyODksImV4cCI6MjA5ODU1MzI4OX0.I8RHhgaEyY79vIbWUO_lYlV-qhbOHJuuZF02teFPn0Q';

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
    target_class_id: u.targetClassId ?? null,
    avatar_seed: u.avatarSeed ?? null
  };
}

export function mapUserAccountFromDb(row: any): UserAccount {
  return {
    username: row.username,
    role: row.role as any,
    fullName: row.full_name,
    studentId: row.student_id !== null ? row.student_id : undefined,
    targetClassId: row.target_class_id !== null ? row.target_class_id : undefined,
    avatarSeed: row.avatar_seed !== null && row.avatar_seed !== undefined ? row.avatar_seed : undefined
  };
}

// ==========================================
// DB OPERATIONS: FETCH & UPSERT & DELETE
// ==========================================

export async function fetchAllData() {
  const tables = [
    { name: 'classes', map: mapClassFromDb, key: 'classes' },
    { name: 'students', map: mapStudentFromDb, key: 'students' },
    { name: 'schedules', map: mapScheduleFromDb, key: 'schedules' },
    { name: 'assignments', map: mapAssignmentFromDb, key: 'assignments' },
    { name: 'resources', map: mapResourceFromDb, key: 'resources' },
    { name: 'assessments', map: mapAssessmentFromDb, key: 'assessments' },
    { name: 'parent_messages', map: mapParentMessageFromDb, key: 'parentMessages' },
    { name: 'class_photos', map: mapClassPhotoFromDb, key: 'classPhotos' },
    { name: 'class_videos', map: mapClassVideoFromDb, key: 'classVideos' },
    { name: 'user_accounts', map: mapUserAccountFromDb, key: 'accounts' }
  ];

  const results: any = {
    classes: null,
    students: null,
    schedules: null,
    assignments: null,
    resources: null,
    assessments: null,
    parentMessages: null,
    classPhotos: null,
    classVideos: null,
    accounts: null
  };

  let successCount = 0;
  const errors: string[] = [];

  try {
    await Promise.all(tables.map(async (t) => {
      try {
        const { data, error } = await supabase.from(t.name).select('*');
        if (error) {
          console.warn(`Supabase error loading table "${t.name}":`, error.message, error.details);
          errors.push(`${t.name}: ${error.message}`);
        } else {
          results[t.key] = data ? data.map(t.map as any) : [];
          successCount++;
        }
      } catch (err: any) {
        console.warn(`Exception loading table "${t.name}":`, err);
        errors.push(`${t.name}: ${err.message || err}`);
      }
    }));

    let finalError = null;
    if (successCount === 0) {
      finalError = "Không thể tải dữ liệu từ bất kỳ bảng nào trên Supabase. Lỗi: " + errors.join("; ");
    } else if (successCount < tables.length) {
      finalError = "Kết nối thành công nhưng một số bảng gặp lỗi: " + errors.join("; ");
    }

    return {
      ...results,
      error: finalError,
      errorsDetails: errors,
      totalSuccess: successCount
    };
  } catch (err: any) {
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
      error: "Không thể kết nối với máy chủ Supabase: " + (err.message || err),
      errorsDetails: [err.message || String(err)],
      totalSuccess: 0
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
