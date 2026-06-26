/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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

// Dữ liệu mặc định ban đầu
export const DEFAULT_CLASSES: ClassInfo[] = [
  { id: 1, name: "Khối 4 - Lớp 4A", studentsCount: 12, room: "Phòng máy 1" },
  { id: 2, name: "Khối 5 - Lớp 5B", studentsCount: 15, room: "Phòng máy 2" }
];

export const DEFAULT_STUDENTS: Student[] = [
  { id: 101, name: "Lê Minh Quân", code: "HS4A01", seat: "Máy-01", row: 1, col: 1, status: "good", stars: 15, classId: 1, pc_status: "good" },
  { id: 102, name: "Trần Mai Chi", code: "HS4A02", seat: "Máy-02", row: 1, col: 2, status: "good", stars: 12, classId: 1, pc_status: "good" },
  { id: 103, name: "Nguyễn Đức Anh", code: "HS4A03", seat: "Máy-03", row: 1, col: 3, status: "good", stars: 18, classId: 1, pc_status: "broken" },
  { id: 104, name: "Phạm Bảo Nam", code: "HS4A04", seat: "Máy-04", row: 1, col: 4, status: "good", stars: 9, classId: 1, pc_status: "good" },
  { id: 105, name: "Hoàng Khánh Vy", code: "HS4A05", seat: "Máy-05", row: 2, col: 1, status: "good", stars: 20, classId: 1, pc_status: "good" },
  { id: 106, name: "Vũ Gia Bảo", code: "HS4A06", seat: "Máy-06", row: 2, col: 2, status: "good", stars: 14, classId: 1, pc_status: "good" },
  { id: 107, name: "Đỗ Hải Yến", code: "HS4A07", seat: "Máy-07", row: 2, col: 3, status: "good", stars: 11, classId: 1, pc_status: "good" },
  { id: 108, name: "Phan Đăng Khoa", code: "HS4A08", seat: "Máy-08", row: 2, col: 4, status: "good", stars: 16, classId: 1, pc_status: "good" },
  { id: 109, name: "Bùi Thanh Trúc", code: "HS4A09", seat: "Máy-09", row: 3, col: 1, status: "good", stars: 13, classId: 1, pc_status: "good" },
  { id: 110, name: "Lê Nhật Minh", code: "HS4A10", seat: "Máy-10", row: 3, col: 2, status: "good", stars: 17, classId: 1, pc_status: "good" },
  { id: 111, name: "Phùng Mỹ Tâm", code: "HS4A11", seat: "Máy-11", row: 3, col: 3, status: "good", stars: 10, classId: 1, pc_status: "good" },
  { id: 112, name: "Trịnh Gia Huy", code: "HS4A12", seat: "Máy-12", row: 3, col: 4, status: "good", stars: 8, classId: 1, pc_status: "good" }
];

export const DEFAULT_SCHEDULES: Schedule[] = [
  { id: 1, classId: 1, type: "lesson", title: "Thực hành: Khám phá thế giới Logo thông minh", date: "Thứ Hai hàng tuần", time: "08:00 - 09:30", room: "Phòng máy 1" },
  { id: 2, classId: 1, type: "exam", title: "Kiểm tra định kỳ: Thực hành Scratch vẽ hình học", date: "24/06/2026", time: "14:00 - 14:45", room: "Phòng máy 1" }
];

export const DEFAULT_ASSIGNMENTS: Assignment[] = [
  { id: 1, title: "Luyện gõ mười ngón cơ bản tại nhà", type: "homework", due: "Trong tuần này", maxPoints: 10, done: false },
  { id: 2, title: "Trắc nghiệm: An toàn thông tin trên mạng Internet", type: "quiz", due: "Trước ngày 25/06", maxPoints: 10, done: false }
];

export const DEFAULT_RESOURCES: LearningResource[] = [
  { id: 1, type: "video", title: "Video thiết kế Scratch: Lập trình game mê cung rượt đuổi", url: "https://www.youtube.com/watch?v=mock", downloads: 420 },
  { id: 2, type: "document", title: "Giáo trình Tin học thực hành lớp 4 - Học kỳ II chuẩn", url: "https://drive.google.com/mock-file", downloads: 350 },
  { id: 3, type: "video", title: "Hướng dẫn gõ phím mười ngón cơ bản cùng chú rùa vui vẻ", url: "https://www.youtube.com/watch?v=mock", downloads: 290 },
  { id: 4, type: "document", title: "Bộ slide thuyết trình mẫu về Trí tuệ Nhân tạo thế hệ mới", url: "https://drive.google.com/mock-file", downloads: 275 },
  { id: 5, type: "video", title: "Học lập trình Scratch bài 1: Khởi động và tạo nhân vật đầu tiên", url: "https://www.youtube.com/watch?v=mock", isNew: true },
  { id: 6, type: "document", title: "Bộ câu hỏi trắc nghiệm ôn tập An toàn thông tin tiểu học", url: "https://drive.google.com/mock-file", isNew: true },
  { id: 7, type: "game", title: "Thử thách gõ phím nhanh cùng Gấu vàng (Game bổ trợ)", isNew: true },
  { id: 8, type: "document", title: "Đề bài tập thực hành thiết kế sơ đồ tư duy Mindmap", url: "https://drive.google.com/mock-file", isNew: true }
];

export const DEFAULT_ASSESSMENTS: Assessment[] = [
  { id: 1, studentId: 101, term: "weekly", score: 9.5, comment: "Con tiếp thu bài thực hành rất nhanh, gõ phím đúng quy tắc mười ngón và hăng hái phát biểu.", parentSigned: true },
  { id: 2, studentId: 101, term: "mid_term_1", score: 9.0, comment: "Đạt kết quả tốt trong đợt kiểm tra thực hành vẽ Scratch.", parentSigned: false }
];

export const DEFAULT_PARENT_MESSAGES: ParentMessage[] = [
  { id: 1, parentName: "Mẹ Minh Quân", date: "Hôm nay", msg: "Cảm ơn thầy đã động viên con ạ. Tối nay về con thích thú khoe được thầy thưởng 2 Sao vàng.", studentName: "Lê Minh Quân" }
];

export const DEFAULT_CLASS_PHOTOS: ClassPhoto[] = [
  { id: 1, title: "Tiết thực hành lập trình mê cung rực rỡ sáng tạo của lớp 4A", author: "Lê Minh Quân", url: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=600&q=80", likes: 15 },
  { id: 2, title: "Thi đấu gõ phím mười ngón siêu tốc độ giữa học kỳ", author: "Trần Mai Chi", url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80", likes: 21 },
  { id: 3, title: "Vinh danh những ngôi sao đạt bảng vàng tuần học thứ 32", author: "Thầy Nguyễn Minh", url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80", likes: 32 }
];

export const DEFAULT_CLASS_VIDEOS: ClassVideo[] = [
  { id: 1, title: "Tiểu phẩm vui: Khi chú gấu vàng Scratch bị lập trình nhầm hướng", author: "Vũ Gia Bảo", duration: "1:45", views: 105 },
  { id: 2, title: "Giáo viên và học sinh chia sẻ trải nghiệm kính VR thực tế ảo", author: "Thầy Nguyễn Minh", duration: "3:20", views: 240 },
  { id: 3, title: "Học sinh khối 4 hướng dẫn các em khối 3 cách bật nguồn máy tính", author: "Phạm Bảo Nam", duration: "2:10", views: 180 }
];

// Danh sách tài khoản mặc định
export const DEFAULT_ACCOUNTS: UserAccount[] = [
  { username: "admin", role: "admin", fullName: "Quản trị viên IT" },
  { username: "teacher", role: "teacher", fullName: "Thầy Nguyễn Minh" },
  { username: "student", role: "student", fullName: "Bé Lê Minh Quân", studentId: 101, targetClassId: 1 },
  { username: "parent", role: "parent", fullName: "Mẹ Lê Minh Quân", studentId: 101, targetClassId: 1 }
];

// Các helper để tải/lưu vào localStorage
export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error loading localStorage key "${key}":`, error);
    return defaultValue;
  }
}

export function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Error saving localStorage key "${key}":`, error);
  }
}
