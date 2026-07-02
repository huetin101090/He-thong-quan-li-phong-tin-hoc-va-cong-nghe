/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ClassInfo {
  id: number;
  name: string;
  studentsCount: number;
  room: string;
}

export interface Student {
  id: number;
  name: string;
  code: string;
  seat: string;
  row: number;
  col: number;
  status: 'good' | 'warning' | 'needs_help';
  stars: number;
  classId: number;
  pc_status: 'good' | 'broken';
}

export interface Schedule {
  id: number;
  classId: number;
  type: 'lesson' | 'exam';
  title: string;
  date: string;
  time: string;
  room: string;
}

export interface Assignment {
  id: number;
  title: string;
  type: 'homework' | 'quiz';
  due: string;
  maxPoints: number;
  done: boolean;
  score?: number;
}

export interface LearningResource {
  id: number;
  type: 'video' | 'document' | 'game';
  title: string;
  url?: string;
  downloads?: number;
  isNew?: boolean;
}

export interface Assessment {
  id: number;
  studentId: number;
  term: 'weekly' | 'mid_term_1' | 'final';
  score: number;
  comment: string;
  parentSigned: boolean;
}

export interface ParentMessage {
  id: number;
  parentName: string;
  date: string;
  msg: string;
  studentName?: string;
}

export interface ClassPhoto {
  id: number;
  title: string;
  author: string;
  url: string;
  likes: number;
}

export interface ClassVideo {
  id: number;
  title: string;
  author: string;
  duration: string;
  views: number;
}

export type UserRole = 'teacher' | 'student' | 'parent' | 'admin';

export interface UserAccount {
  username: string;
  role: UserRole;
  fullName: string;
  studentId?: number; // Liên kết cho học sinh/phụ huynh
  targetClassId?: number;
  avatarSeed?: string;
}
