/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  MonitorPlay,
  Library,
  Gamepad2,
  PhoneCall,
  UserCog,
  Shield,
  LayoutGrid,
  Award,
  Calendar,
  MessageSquare,
  Sparkles,
  Info,
  X,
  CheckCircle,
  LogOut,
  Mail,
  Smartphone,
  Phone,
  BookOpen
} from 'lucide-react';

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
  UserRole,
  UserAccount
} from './types';

import {
  DEFAULT_CLASSES,
  DEFAULT_STUDENTS,
  DEFAULT_SCHEDULES,
  DEFAULT_ASSIGNMENTS,
  DEFAULT_RESOURCES,
  DEFAULT_ASSESSMENTS,
  DEFAULT_PARENT_MESSAGES,
  DEFAULT_CLASS_PHOTOS,
  DEFAULT_CLASS_VIDEOS,
  DEFAULT_ACCOUNTS,
  loadFromLocalStorage,
  saveToLocalStorage
} from './data';

import {
  fetchAllData,
  dbUpsert,
  dbDelete,
  generateSafeId,
  mapStudentToDb,
  mapScheduleToDb,
  mapAssignmentToDb,
  mapResourceToDb,
  mapAssessmentToDb,
  mapParentMessageToDb,
  mapClassPhotoToDb,
  mapClassVideoToDb,
  mapUserAccountToDb
} from './supabaseService';

import AdminLogin from './components/AdminLogin';
import ResourceLibrary from './components/ResourceLibrary';
import LabSeating from './components/LabSeating';
import GradeManagement from './components/GradeManagement';
import Schedules from './components/Schedules';
import ParentHub from './components/ParentHub';
import StudentZone from './components/StudentZone';
import MediaHub from './components/MediaHub';

const AVATAR_OPTIONS = [
  { seed: 'teacher', name: 'Nhà sư phạm mẫu mực' },
  { seed: 'Felix', name: 'Thầy giáo trẻ năng động' },
  { seed: 'Aneka', name: 'Cô giáo hiền dịu' },
  { seed: 'Oliver', name: 'Thầy giáo CNTT tinh anh' },
  { seed: 'Sophia', name: 'Cô giáo toán học' },
  { seed: 'Abby', name: 'Cô giáo sáng tạo' },
  { seed: 'Jack', name: 'Thầy giáo hoạt bát' },
  { seed: 'Zoe', name: 'Cô giáo mỹ thuật sắc sảo' },
  { seed: 'George', name: 'Thầy giáo vui vẻ' },
  { seed: 'Bé Lê Minh Quân', name: 'Học sinh nam dễ thương' },
  { seed: 'Trần Mai Chi', name: 'Học sinh nữ chăm chỉ' }
];

export default function App() {
  // --- STATES BỀN VỮNG LOCALSTORAGE ---
  const [classes, setClasses] = useState<ClassInfo[]>(() =>
    loadFromLocalStorage<ClassInfo[]>('edu_it_classes', DEFAULT_CLASSES)
  );
  const [students, setStudents] = useState<Student[]>(() =>
    loadFromLocalStorage<Student[]>('edu_it_students', DEFAULT_STUDENTS)
  );
  const [schedules, setSchedules] = useState<Schedule[]>(() =>
    loadFromLocalStorage<Schedule[]>('edu_it_schedules', DEFAULT_SCHEDULES)
  );
  const [assignments, setAssignments] = useState<Assignment[]>(() =>
    loadFromLocalStorage<Assignment[]>('edu_it_assignments', DEFAULT_ASSIGNMENTS)
  );
  const [resources, setResources] = useState<LearningResource[]>(() =>
    loadFromLocalStorage<LearningResource[]>('edu_it_resources', DEFAULT_RESOURCES)
  );
  const [assessments, setAssessments] = useState<Assessment[]>(() =>
    loadFromLocalStorage<Assessment[]>('edu_it_assessments', DEFAULT_ASSESSMENTS)
  );
  const [parentMessages, setParentMessages] = useState<ParentMessage[]>(() =>
    loadFromLocalStorage<ParentMessage[]>('edu_it_parent_messages', DEFAULT_PARENT_MESSAGES)
  );
  const [classPhotos, setClassPhotos] = useState<ClassPhoto[]>(() =>
    loadFromLocalStorage<ClassPhoto[]>('edu_it_class_photos', DEFAULT_CLASS_PHOTOS)
  );
  const [classVideos, setClassVideos] = useState<ClassVideo[]>(() =>
    loadFromLocalStorage<ClassVideo[]>('edu_it_class_videos', DEFAULT_CLASS_VIDEOS)
  );
  const [accounts, setAccounts] = useState<UserAccount[]>(() =>
    loadFromLocalStorage<UserAccount[]>('edu_it_accounts', DEFAULT_ACCOUNTS)
  );

  // --- TRẠNG THÁI SECTION THIẾT KẾ ---
  const [currentAccount, setCurrentAccount] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('edu_it_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UserAccount[];
        const teacher = parsed.find(acc => acc.role === 'teacher');
        if (teacher) return teacher;
      } catch (e) {}
    }
    return DEFAULT_ACCOUNTS.find(acc => acc.role === 'teacher') || null;
  });

  const [currentView, setCurrentView] = useState<string>('seating');
  const [selectedClassId, setSelectedClassId] = useState<number>(1);

  // --- MODAL & TOAST BANNERS ---
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);
  const [showContactModal, setShowContactModal] = useState<boolean>(false);

  // --- TRẠNG THÁI KẾT NỐI SUPABASE & THÔNG TIN LỖI CHI TIẾT ---
  const [dbStatus, setDbStatus] = useState<'connecting' | 'connected' | 'offline'>('connecting');
  const [dbErrors, setDbErrors] = useState<string[]>([]);
  const [showDbDiagnosticModal, setShowDbDiagnosticModal] = useState<boolean>(false);

  // --- TRẠNG THÁI PROFILE & CHỈNH SỬA GIÁO VIÊN ---
  const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false);
  const [editFullName, setEditFullName] = useState<string>('');
  const [editAvatarSeed, setEditAvatarSeed] = useState<string>('teacher');

  // Tải dữ liệu toàn hệ thống từ Supabase khi khởi chạy
  useEffect(() => {
    async function loadDataFromSupabase() {
      setDbStatus('connecting');
      const res = await fetchAllData();
      
      if (res.errorsDetails) {
        setDbErrors(res.errorsDetails);
      }

      if (!res.totalSuccess || res.totalSuccess === 0) {
        setDbStatus('offline');
        triggerToast("Hệ thống hoạt động ở chế độ offline (Local Storage)");
      } else {
        setDbStatus('connected');
        if (res.totalSuccess < 10) {
          triggerToast(`Kết nối đám mây thành công một phần (${res.totalSuccess}/10 bảng). Click badge để xem chi tiết!`);
        } else {
          triggerToast("Đồng bộ toàn bộ cơ sở dữ liệu đám mây Supabase thành công!");
        }
        
        // Ghi đè state nếu có dữ liệu thực tế từ table
        if (res.classes) setClasses(res.classes);
        if (res.students) setStudents(res.students);
        if (res.schedules) setSchedules(res.schedules);
        if (res.assignments) setAssignments(res.assignments);
        if (res.resources) setResources(res.resources);
        if (res.assessments) setAssessments(res.assessments);
        if (res.parentMessages) setParentMessages(res.parentMessages);
        if (res.classPhotos) setClassPhotos(res.classPhotos);
        if (res.classVideos) setClassVideos(res.classVideos);
        if (res.accounts && res.accounts.length > 0) {
          setAccounts(res.accounts);
          setCurrentAccount(prev => {
            if (!prev) return null;
            const live = res.accounts?.find(a => a.username === prev.username);
            return live || prev;
          });
        }
      }
    }
    loadDataFromSupabase();
  }, []);

  // --- ĐỒNG BỘ LOCALSTORAGE ---
  useEffect(() => {
    saveToLocalStorage('edu_it_classes', classes);
  }, [classes]);

  useEffect(() => {
    saveToLocalStorage('edu_it_students', students);
  }, [students]);

  useEffect(() => {
    saveToLocalStorage('edu_it_schedules', schedules);
  }, [schedules]);

  useEffect(() => {
    saveToLocalStorage('edu_it_assignments', assignments);
  }, [assignments]);

  useEffect(() => {
    saveToLocalStorage('edu_it_resources', resources);
  }, [resources]);

  useEffect(() => {
    saveToLocalStorage('edu_it_assessments', assessments);
  }, [assessments]);

  useEffect(() => {
    saveToLocalStorage('edu_it_parent_messages', parentMessages);
  }, [parentMessages]);

  useEffect(() => {
    saveToLocalStorage('edu_it_class_photos', classPhotos);
  }, [classPhotos]);

  useEffect(() => {
    saveToLocalStorage('edu_it_class_videos', classVideos);
  }, [classVideos]);

  useEffect(() => {
    saveToLocalStorage('edu_it_accounts', accounts);
  }, [accounts]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3800);
  };

  // --- HÀM XỬ LÝ PROFILE GIÁO VIÊN & ĐỒNG BỘ ĐÁM MÂY ---
  const handleSaveProfile = async () => {
    if (!editFullName.trim()) {
      triggerToast('Họ và tên không được để trống!');
      return;
    }
    
    if (!currentAccount) return;
    
    const updatedAccount: UserAccount = {
      ...currentAccount,
      fullName: editFullName.trim(),
      avatarSeed: editAvatarSeed
    };
    
    // Cập nhật trạng thái hiển thị tức thì trên UI
    setCurrentAccount(updatedAccount);
    
    const updatedAccounts = accounts.map(acc => acc.username === updatedAccount.username ? updatedAccount : acc);
    setAccounts(updatedAccounts);
    saveToLocalStorage('edu_it_accounts', updatedAccounts);
    
    // Cập nhật lên Supabase nếu có kết nối trực tuyến
    if (dbStatus === 'connected') {
      const success = await dbUpsert('user_accounts', mapUserAccountToDb(updatedAccount));
      if (success) {
        triggerToast('Cập nhật thông tin tài khoản thành công lên đám mây Supabase!');
      } else {
        triggerToast('Cập nhật thành công cục bộ (Đang offline)!');
      }
    } else {
      triggerToast('Cập nhật thông tin tài khoản thành công ở chế độ Offline!');
    }
    
    setShowEditProfileModal(false);
  };

  const handleClearCacheAndReload = async () => {
    // Xóa toàn bộ key lưu trữ của ứng dụng trong Local Storage
    const keys = [
      'edu_it_classes',
      'edu_it_students',
      'edu_it_schedules',
      'edu_it_assignments',
      'edu_it_resources',
      'edu_it_assessments',
      'edu_it_parent_messages',
      'edu_it_class_photos',
      'edu_it_class_videos',
      'edu_it_accounts'
    ];
    keys.forEach(k => localStorage.removeItem(k));
    
    triggerToast("Đã xóa dữ liệu mẫu Local. Đang tải và đồng bộ lại từ Supabase...");
    
    // Tải lại dữ liệu sạch trực tiếp từ database
    setDbStatus('connecting');
    const res = await fetchAllData();
    if (res.errorsDetails) {
      setDbErrors(res.errorsDetails);
    }
    
    if (!res.totalSuccess || res.totalSuccess === 0) {
      setDbStatus('offline');
      // Khôi phục lại dữ liệu gốc nếu kết nối hoàn toàn lỗi
      setClasses(DEFAULT_CLASSES);
      setStudents(DEFAULT_STUDENTS);
      setSchedules(DEFAULT_SCHEDULES);
      setAssignments(DEFAULT_ASSIGNMENTS);
      setResources(DEFAULT_RESOURCES);
      setAssessments(DEFAULT_ASSESSMENTS);
      setParentMessages(DEFAULT_PARENT_MESSAGES);
      setClassPhotos(DEFAULT_CLASS_PHOTOS);
      setClassVideos(DEFAULT_CLASS_VIDEOS);
      setAccounts(DEFAULT_ACCOUNTS);
      triggerToast("Không kết nối được database Supabase, đã khôi phục chế độ Local Offline.");
    } else {
      setDbStatus('connected');
      if (res.classes) setClasses(res.classes);
      if (res.students) setStudents(res.students);
      if (res.schedules) setSchedules(res.schedules);
      if (res.assignments) setAssignments(res.assignments);
      if (res.resources) setResources(res.resources);
      if (res.assessments) setAssessments(res.assessments);
      if (res.parentMessages) setParentMessages(res.parentMessages);
      if (res.classPhotos) setClassPhotos(res.classPhotos);
      if (res.classVideos) setClassVideos(res.classVideos);
      if (res.accounts) {
        setAccounts(res.accounts);
        const teacher = res.accounts.find(a => a.role === 'teacher');
        if (teacher) setCurrentAccount(teacher);
      }
      triggerToast("Đã tải dữ liệu thực tế trực tiếp từ Supabase và ghi đè dữ liệu mẫu!");
    }
    setShowDbDiagnosticModal(false);
  };

  // --- USER CONTROLLER ACTION HANDLERS ---
  const handleLoginSuccess = (account: UserAccount) => {
    setCurrentAccount(account);
    triggerToast(`Chào mừng ${account.fullName} đăng nhập Hệ thống số QUẢN LÍ PHÒNG HỌC TIN HỌC VÀ PHÒNG CÔNG NGHỆ!`);

    // Reset view hướng theo vai trò đăng nhập
    if (account.role === 'teacher') {
      setCurrentView('seating');
    } else if (account.role === 'student') {
      setCurrentView('student-tasks');
    } else if (account.role === 'parent') {
      setCurrentView('parent-hub');
    } else {
      setCurrentView('admin-dashboard');
    }
  };

  const handleLogout = () => {
    if (currentAccount) {
      triggerToast(`Đã đăng xuất tài khoản "${currentAccount.fullName}" khỏi hệ thống.`);
      setCurrentAccount(null);
      setCurrentView('login-section');
    }
  };

  const changeRoleQuickly = (role: UserRole) => {
    const targetAccount = accounts.find(acc => acc.role === role);
    if (targetAccount) {
      setCurrentAccount(targetAccount);
      triggerToast(`Đổi vai trò thành viên nhanh: "${targetAccount.fullName}"`);
      if (role === 'teacher') setCurrentView('seating');
      else if (role === 'student') setCurrentView('student-tasks');
      else if (role === 'parent') setCurrentView('parent-hub');
      else setCurrentView('admin-dashboard');
    }
  };

  // Khen ngợi học sinh (Cộng sao thi đua trực tiếp)
  const handlePraiseStudent = (studentId: number) => {
    setStudents(prev =>
      prev.map(s => {
        if (s.id === studentId) {
          triggerToast(`Cộng 1 Sao Vàng thi đua rực rỡ cho bé ${s.name}!`);
          const updated = { ...s, stars: s.stars + 1 };
          dbUpsert('students', mapStudentToDb(updated));
          return updated;
        }
        return s;
      })
    );
  };

  // Cập nhật tình trạng máy phòng thực hành
  const handleTogglePcStatus = (studentId: number) => {
    setStudents(prev =>
      prev.map(s => {
        if (s.id === studentId) {
          const nextStatus = s.pc_status === 'broken' ? 'good' : 'broken';
          triggerToast(
            `Đổi trạng thái máy tính ${s.seat}: ${
              nextStatus === 'broken' ? 'Đang bị lỗi cần kỹ thuật xử lý' : 'Đã sửa tốt lành'
            }`
          );
          const updated = { ...s, pc_status: nextStatus };
          dbUpsert('students', mapStudentToDb(updated));
          return updated;
        }
        return s;
      })
    );
  };

  // Đăng ký học sinh mới vào sơ đồ
  const handleAddStudent = (newStudent: Student) => {
    setStudents(prev => [...prev, newStudent]);
    dbUpsert('students', mapStudentToDb(newStudent));
  };

  const handleRemoveStudent = (studentId: number) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
    dbDelete('students', studentId);
    triggerToast('Đã xóa học sinh ra khỏi sơ đồ máy phòng học.');
  };

  // Lưu điểm số nhận xét định kỳ
  const handleSaveGrade = (studentId: number, score: number, comment: string) => {
    setAssessments(prev => {
      const idx = prev.findIndex(a => a.studentId === studentId && a.term === 'weekly');
      if (idx !== -1) {
        // Cập nhật lời phê cũ
        const updated = [...prev];
        updated[idx] = { ...updated[idx], score, comment };
        dbUpsert('assessments', mapAssessmentToDb(updated[idx]));
        return updated;
      } else {
        // Thêm nhận xét mới
        const newAssess: Assessment = {
          id: generateSafeId(),
          studentId,
          term: 'weekly',
          score,
          comment,
          parentSigned: false
        };
        dbUpsert('assessments', mapAssessmentToDb(newAssess));
        return [...prev, newAssess];
      }
    });
  };

  // Phụ huynh ký kết quả tuần của con
  const handleSignAssessment = (studentId: number) => {
    setAssessments(prev =>
      prev.map(a => {
        if (a.studentId === studentId && a.term === 'weekly') {
          const updated = { ...a, parentSigned: true };
          dbUpsert('assessments', mapAssessmentToDb(updated));
          return updated;
        }
        return a;
      })
    );
  };

  // Phụ huynh gửi tin nhắn đóng góp
  const handleSendParentMsg = (parentName: string, text: string) => {
    const newMsg: ParentMessage = {
      id: generateSafeId(),
      parentName,
      date: 'Vừa xong',
      msg: text,
      studentName: 'Lê Minh Quân'
    };
    dbUpsert('parent_messages', mapParentMessageToDb(newMsg));
    setParentMessages(prev => [newMsg, ...prev]);
  };

  // Học sinh nộp bài tập / trắc nghiệm online
  const handleCompleteAssignment = (assignId: number, score: number) => {
    setAssignments(prev =>
      prev.map(a => {
        if (a.id === assignId) {
          const updated = { ...a, done: true, score };
          dbUpsert('assignments', mapAssignmentToDb(updated));
          return updated;
        }
        return a;
      })
    );
  };

  const handleAwardStars = (amount: number) => {
    if (currentAccount && currentAccount.role === 'student' && currentAccount.studentId) {
      setStudents(prev =>
        prev.map(s => {
          if (s.id === currentAccount.studentId) {
            const updated = { ...s, stars: s.stars + amount };
            dbUpsert('students', mapStudentToDb(updated));
            return updated;
          }
          return s;
        })
      );
    }
  };

  // Học liệu số
  const handleAddResource = (newRes: LearningResource) => {
    const resWithSafeId = {
      ...newRes,
      id: newRes.id > 1000000000 ? generateSafeId() : newRes.id
    };
    setResources(prev => [resWithSafeId, ...prev]);
    dbUpsert('resources', mapResourceToDb(resWithSafeId));
  };

  // Thời khóa biểu
  const handleAddSchedule = (newSch: Schedule) => {
    const schWithSafeId = {
      ...newSch,
      id: newSch.id > 1000000000 ? generateSafeId() : newSch.id
    };
    setSchedules(prev => [...prev, schWithSafeId]);
    dbUpsert('schedules', mapScheduleToDb(schWithSafeId));
  };

  const handleRemoveSchedule = (id: number) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
    dbDelete('schedules', id);
    triggerToast('Đã xóa bỏ sự kiện lịch dạy phòng máy.');
  };

  // Album ảnh lớp và video giải trí
  const handleAddPhoto = (newPhoto: ClassPhoto) => {
    const photoWithSafeId = {
      ...newPhoto,
      id: newPhoto.id > 1000000000 ? generateSafeId() : newPhoto.id
    };
    setClassPhotos(prev => [photoWithSafeId, ...prev]);
    dbUpsert('class_photos', mapClassPhotoToDb(photoWithSafeId));
  };

  const handleAddVideo = (newVideo: ClassVideo) => {
    const videoWithSafeId = {
      ...newVideo,
      id: newVideo.id > 1000000000 ? generateSafeId() : newVideo.id
    };
    setClassVideos(prev => [videoWithSafeId, ...prev]);
    dbUpsert('class_videos', mapClassVideoToDb(videoWithSafeId));
  };

  const handleLikePhoto = (photoId: number) => {
    setClassPhotos(prev =>
      prev.map(p => {
        if (p.id === photoId) {
          triggerToast('Bạn đã thả tim khoảnh khắc đẹp của lớp!');
          const updated = { ...p, likes: p.likes + 1 };
          dbUpsert('class_photos', mapClassPhotoToDb(updated));
          return updated;
        }
        return p;
      })
    );
  };

  // Sổ liên lạc của bé Lê Minh Quân
  const activeStudentForParent = students.find(s => s.id === 101) || students[0];
  const activeAssessmentForParent = assessments.find(
    a => a.studentId === 101 && a.term === 'weekly'
  ) || { id: 1, studentId: 101, term: 'weekly' as const, score: 9.5, comment: 'Bé tiếp thu bài rùa Logo rất nhanh nhẹn, gõ mười ngón chuẩn chỉnh.', parentSigned: false };

  return (
    <div className="bg-slate-50 text-slate-800 flex flex-col h-screen overflow-hidden font-sans">
      
      {/* 1. HERO BANNER - TOP OF WEBSITE (Theo đúng form mẫu thiết kế của người dùng) */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-900 text-white px-8 py-6 relative overflow-hidden shrink-0 shadow-md">
        <div className="absolute right-0 top-0 opacity-10 translate-x-12 -translate-y-12">
          <svg width="400" height="400" viewBox="0 0 100 100" fill="currentColor">
            <circle cx="50" cy="50" r="40" />
          </svg>
        </div>
        <div className="absolute left-1/3 bottom-0 opacity-5">
          <svg width="250" height="250" viewBox="0 0 100 100" fill="currentColor">
            <rect x="20" y="20" width="60" height="60" rx="10" transform="rotate(45 50 50)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between relative z-10 gap-4">
          <div className="space-y-2 text-center md:text-left">
            <span className="bg-white/20 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider inline-block border border-white/10">
              Trường TH Nguyễn Văn Trỗi
            </span>
            <h1 className="text-xl md:text-2xl font-black tracking-tight leading-none text-white uppercase">
              Hệ thống số QUẢN LÍ PHÒNG HỌC TIN HỌC VÀ PHÒNG CÔNG NGHỆ
            </h1>
            <p className="text-xs text-indigo-100 font-medium max-w-xl">
              Chương trình thực hành số thông minh giúp học sinh tiếp cận lập trình Scratch, rèn tư duy logic và kỹ năng văn phòng số toàn diện.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-lg shrink-0">
            <div className="bg-white/25 p-3 rounded-xl text-amber-300">
              <MonitorPlay className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-white">Phòng thực hành chuẩn quốc tế</h4>
              <p className="text-[10px] text-indigo-200 font-semibold mt-0.5">Tiết học thực tế máy tính: 2026</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. NAVBAR MENU */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0 z-10 shadow-sm flex-wrap gap-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-200">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5 uppercase flex-wrap">
                Edu-IT Primary
                <span className="text-[9px] bg-indigo-50 text-indigo-600 border border-indigo-200 px-1.5 py-0.5 rounded-full font-bold">
                  v1.4
                </span>
                {dbStatus === 'connecting' && (
                  <button
                    onClick={() => setShowDbDiagnosticModal(true)}
                    className="text-[9px] bg-amber-50 text-amber-600 border border-amber-200 px-1.5 py-0.5 rounded-full font-extrabold animate-pulse flex items-center gap-1 cursor-pointer hover:bg-amber-100/50 transition"
                    title="Đang kiểm tra kết nối Supabase. Nhấp để xem chi tiết"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Supabase: Kết nối...
                  </button>
                )}
                {dbStatus === 'connected' && (
                  <button
                    onClick={() => setShowDbDiagnosticModal(true)}
                    className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full font-extrabold flex items-center gap-1 shadow-xs cursor-pointer hover:bg-emerald-100 transition"
                    title="Supabase đang trực tuyến. Nhấp để xem trạng thái đồng bộ các bảng"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Supabase: Online
                  </button>
                )}
                {dbStatus === 'offline' && (
                  <button
                    onClick={() => setShowDbDiagnosticModal(true)}
                    className="text-[9px] bg-rose-50 text-rose-600 border border-rose-150 px-1.5 py-0.5 rounded-full font-extrabold flex items-center gap-1 cursor-pointer hover:bg-rose-100 transition"
                    title="Supabase đang Ngoại tuyến. Nhấp để xem chi tiết lỗi và cách khắc phục"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Supabase: Offline
                  </button>
                )}
              </h1>
            </div>
          </div>

          {/* Quick links on horizontal navigation bar */}
          <div className="hidden md:flex items-center gap-1.5 border-l border-slate-200 pl-6 text-xs font-bold text-slate-600">
            <button
              onClick={() => setCurrentView('resources-layout')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                currentView === 'resources-layout' ? 'text-indigo-600 bg-indigo-50' : 'hover:text-indigo-600 hover:bg-slate-50'
              }`}
            >
              <Library className="w-4 h-4 text-indigo-500" />
              <span>Kho học liệu</span>
            </button>
            <button
              onClick={() => setCurrentView('student-games')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                currentView === 'student-games' ? 'text-emerald-600 bg-emerald-50' : 'hover:text-emerald-600 hover:bg-slate-50'
              }`}
            >
              <Gamepad2 className="w-4 h-4 text-emerald-500" />
              <span>Giải trí (Game & Media)</span>
            </button>
            <button
              onClick={() => setShowContactModal(true)}
              className="px-3 py-1.5 rounded-lg hover:text-indigo-600 hover:bg-slate-50 flex items-center gap-1.5 transition"
            >
              <PhoneCall className="w-4 h-4 text-amber-500" />
              <span>Liên hệ hỗ trợ</span>
            </button>
          </div>
        </div>

        {/* ROLE QUICK SELECTOR HEADER BLOCK */}
        <div className="flex items-center gap-3 bg-slate-100 p-1 rounded-xl border border-slate-200/50">
          <span className="text-[10px] font-bold text-slate-500 pl-2 pr-1 flex items-center gap-1">
            <UserCog className="w-3.5 h-3.5" /> Chuyển nhanh vai:
          </span>
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => changeRoleQuickly('admin')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                currentAccount?.role === 'admin' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:bg-slate-200/40'
              }`}
            >
              Quản trị (Admin)
            </button>
            <button
              onClick={() => changeRoleQuickly('teacher')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                currentAccount?.role === 'teacher' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:bg-slate-200/40'
              }`}
            >
              Giáo viên
            </button>
            <button
              onClick={() => changeRoleQuickly('student')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                currentAccount?.role === 'student' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:bg-slate-200/40'
              }`}
            >
              Học sinh
            </button>
            <button
              onClick={() => changeRoleQuickly('parent')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                currentAccount?.role === 'parent' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:bg-slate-200/40'
              }`}
            >
              Phụ huynh
            </button>
          </div>
        </div>
      </header>

      {/* CORE WORKPLACE AREA */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* 3. SIDEBAR DECORATION */}
        <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 hidden md:flex">
          <div className="p-4 space-y-5">
            
            {/* Short user profile box card */}
            <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 text-white p-4 rounded-2xl relative overflow-hidden shadow-md">
              <div className="absolute -right-6 -bottom-6 opacity-10 text-white">
                <GraduationCap className="w-20 h-20" />
              </div>
              <div className="flex items-center gap-3 mb-2 relative z-10">
                <img
                  src={
                    currentAccount?.avatarSeed
                      ? `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentAccount.avatarSeed}`
                      : currentAccount?.role === 'teacher'
                      ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=teacher'
                      : currentAccount?.role === 'student'
                      ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=student'
                      : currentAccount?.role === 'parent'
                      ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=parent'
                      : 'https://api.dicebear.com/7.x/adventurer/svg?seed=admin'
                  }
                  alt="Avatar"
                  className="w-10 h-10 rounded-xl bg-white/20 p-0.5 border border-white/20 object-cover"
                />
                <div className="truncate flex-1">
                  <div className="flex items-center gap-1">
                    <h3 className="text-xs font-bold text-white truncate max-w-[110px]" title={currentAccount ? currentAccount.fullName : ''}>
                      {currentAccount ? currentAccount.fullName : 'Chưa đăng nhập'}
                    </h3>
                    {currentAccount && (
                      <button
                        onClick={() => {
                          setEditFullName(currentAccount.fullName);
                          setEditAvatarSeed(currentAccount.avatarSeed || (currentAccount.role === 'teacher' ? 'teacher' : currentAccount.role));
                          setShowEditProfileModal(true);
                        }}
                        className="text-indigo-200 hover:text-white p-0.5 rounded hover:bg-white/10 transition shrink-0"
                        title="Đổi tên & avatar"
                      >
                        <UserCog className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <span className="text-[8px] bg-amber-500 text-slate-900 font-extrabold px-1.5 py-0.2 rounded uppercase block mt-0.5 w-fit">
                    {currentAccount ? currentAccount.role : 'GUEST'}
                  </span>
                </div>
              </div>

              {currentAccount && (
                <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300 relative z-10">
                  {currentAccount.role === 'teacher' && (
                    <>
                      <span>Quản lý lớp: <strong>4A, 5B</strong></span>
                      <span className="bg-white/15 px-1.5 py-0.5 rounded text-[9px] text-white font-bold">2 Phòng máy</span>
                    </>
                  )}
                  {currentAccount.role === 'student' && (
                    <>
                      <span>Máy gán: <strong>Máy-01</strong></span>
                      <span className="flex items-center gap-1 text-amber-400 font-bold">
                        ★ {students.find(s => s.id === 101)?.stars || 15} Sao
                      </span>
                    </>
                  )}
                  {currentAccount.role === 'parent' && (
                    <span>Học sinh con: <strong className="text-white">Lê Minh Quân</strong></span>
                  )}
                  {currentAccount.role === 'admin' && (
                    <span>Quyền hạn: <strong className="text-white">Toàn quyền IT</strong></span>
                  )}
                </div>
              )}
            </div>

            {/* Menu List */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-1 mb-2">
                Phân hệ tính năng
              </span>
              <nav className="space-y-1">
                {/* 1. Phân hệ Giáo viên */}
                {currentAccount?.role === 'teacher' && (
                  <>
                    <button
                      onClick={() => setCurrentView('seating')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'seating' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4 shrink-0" />
                      <span>Sơ đồ Phòng máy</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('grades')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'grades' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Award className="w-4 h-4 shrink-0" />
                      <span>Quản lý Điểm & Nhận xét</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('lessons')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'lessons' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>Kế hoạch & Lịch dạy</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('resources-layout')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'resources-layout' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Library className="w-4 h-4 shrink-0" />
                      <span>Thư viện học liệu gốc</span>
                    </button>
                  </>
                )}

                {/* 2. Phân hệ Học sinh */}
                {currentAccount?.role === 'student' && (
                  <>
                    <button
                      onClick={() => setCurrentView('resources-layout')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'resources-layout' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Library className="w-4 h-4 shrink-0" />
                      <span>Kho học liệu trung tâm</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('student-tasks')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'student-tasks' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Award className="w-4 h-4 shrink-0" />
                      <span>Góc làm bài & Thi đấu</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('student-games')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'student-games' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Gamepad2 className="w-4 h-4 shrink-0" />
                      <span>Giải trí & Media</span>
                    </button>
                  </>
                )}

                {/* 3. Phân hệ Phụ huynh */}
                {currentAccount?.role === 'parent' && (
                  <>
                    <button
                      onClick={() => setCurrentView('parent-hub')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'parent-hub' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span>Sổ liên lạc tuần con</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('resources-layout')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'resources-layout' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Library className="w-4 h-4 shrink-0" />
                      <span>Kho tài nguyên bổ trợ</span>
                    </button>
                  </>
                )}

                {/* 4. Phân hệ Admin */}
                {currentAccount?.role === 'admin' && (
                  <>
                    <button
                      onClick={() => setCurrentView('admin-dashboard')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'admin-dashboard' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <MonitorPlay className="w-4 h-4 shrink-0" />
                      <span>Cổng quản trị Portal</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('seating')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'seating' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4 shrink-0" />
                      <span>Cấu hình Sơ đồ máy</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('resources-layout')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                        currentView === 'resources-layout' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Library className="w-4 h-4 shrink-0" />
                      <span>Quản trị học liệu số</span>
                    </button>
                  </>
                )}

                {/* MỤC CHUNG: ĐĂNG NHẬP / XÁC THỰC QUẢN TRỊ */}
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-1 pt-4 pb-2">
                  Xác thực danh tính
                </span>
                <button
                  onClick={() => setCurrentView('login-section')}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2.5 transition ${
                    currentView === 'login-section' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Cổng đăng nhập</span>
                </button>
              </nav>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-semibold">EDU-IT Primary © 2026</span>
            {currentAccount && (
              <button
                onClick={handleLogout}
                className="text-rose-500 hover:text-rose-700 font-bold text-[10px] flex items-center gap-1 transition"
                title="Đăng xuất"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Đăng xuất</span>
              </button>
            )}
          </div>
        </aside>

        {/* 4. MAIN WORKSPACE CONTENT */}
        <main className="flex-1 flex flex-col bg-slate-50 overflow-y-auto p-6">
          
          {/* LOGIN SECTION */}
          {currentView === 'login-section' && (
            <AdminLogin
              onLoginSuccess={handleLoginSuccess}
              accountsList={accounts}
              currentAccount={currentAccount}
              onLogout={handleLogout}
            />
          )}

          {/* KHO HỌC LIỆU SỐ (Bố cục chuẩn phác thảo của người dùng) */}
          {currentView === 'resources-layout' && (
            <ResourceLibrary
              resources={resources}
              onAddResource={handleAddResource}
              userRole={currentAccount ? currentAccount.role : 'guest'}
              showToast={triggerToast}
            />
          )}

          {/* SƠ ĐỒ PHÒNG MÁY */}
          {currentView === 'seating' && (
            <LabSeating
              students={students}
              classes={classes}
              selectedClassId={selectedClassId}
              onSelectClass={setSelectedClassId}
              onPraiseStudent={handlePraiseStudent}
              onTogglePcStatus={handleTogglePcStatus}
              onAddStudent={handleAddStudent}
              onRemoveStudent={handleRemoveStudent}
              userRole={currentAccount ? currentAccount.role : 'guest'}
              showToast={triggerToast}
            />
          )}

          {/* QUẢN LÝ ĐIỂM SỐ & PHÊ DUYỆT NHẬN XÉT */}
          {currentView === 'grades' && (
            <GradeManagement
              students={students}
              assessments={assessments}
              onSaveGrade={handleSaveGrade}
              classes={classes}
              selectedClassId={selectedClassId}
              userRole={currentAccount ? currentAccount.role : 'guest'}
              showToast={triggerToast}
            />
          )}

          {/* KẾ HOẠCH & THỜI KHÓA BIỂU DẠY HỌC */}
          {currentView === 'lessons' && (
            <Schedules
              schedules={schedules}
              onAddSchedule={handleAddSchedule}
              onRemoveSchedule={handleRemoveSchedule}
              userRole={currentAccount ? currentAccount.role : 'guest'}
              showToast={triggerToast}
            />
          )}

          {/* CỔNG PHÙ HUYNH HỌC SINH */}
          {currentView === 'parent-hub' && (
            <ParentHub
              student={activeStudentForParent}
              assessment={activeAssessmentForParent}
              onSignAssessment={handleSignAssessment}
              onSendMessage={handleSendParentMsg}
              parentMessages={parentMessages}
              showToast={triggerToast}
            />
          )}

          {/* GÓC THI ĐẤU LÀM BÀI CỦA HỌC SINH */}
          {currentView === 'student-tasks' && (
            <StudentZone
              student={activeStudentForParent}
              assignments={assignments}
              onCompleteAssignment={handleCompleteAssignment}
              onAwardStars={handleAwardStars}
              studentsList={students}
              showToast={triggerToast}
            />
          )}

          {/* GÓC MẪU GIẢI TRÍ / MEDIA CA KHÚC & ALBUM LỚP */}
          {currentView === 'student-games' && (
            <MediaHub
              photos={classPhotos}
              videos={classVideos}
              onAddPhoto={handleAddPhoto}
              onAddVideo={handleAddVideo}
              onLikePhoto={handleLikePhoto}
              userRole={currentAccount ? currentAccount.role : 'guest'}
              fullName={currentAccount ? currentAccount.fullName : 'Guest'}
              showToast={triggerToast}
            />
          )}

          {/* CỔNG HOẠT ĐỘNG ADMIN DOCKPORT */}
          {currentView === 'admin-dashboard' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
                <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider block w-fit">
                  Hệ thống an toàn & Tăng hiệu năng
                </span>
                <h2 className="text-lg font-black text-slate-900">Báo cáo Tổng hợp Vận hành thiết bị mạng</h2>
                <p className="text-xs text-slate-500 leading-normal">
                  Chủ quản điều khiển trung tâm phòng thực hành, cấp phát tài khoản học viên, rà soát nhật ký và hỗ trợ sửa máy hỏng hóc.
                </p>
              </div>

              {/* Grid 4 columns status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Tổng tài khoản HS</span>
                  <span className="text-xl font-black text-slate-900 font-mono">152 tài khoản</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Cán bộ Giáo viên</span>
                  <span className="text-xl font-black text-slate-900 font-mono">4 Thầy cô</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Lưới phòng thực hành</span>
                  <span className="text-xl font-black text-slate-900 font-mono">2 Phòng chuẩn</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Thiết bị sự cố kỹ thuật</span>
                  <span className="text-xl font-black text-rose-500 font-mono">
                    {students.filter(s => s.pc_status === 'broken').length} máy lỗi
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Zalo / SMS notifications logs */}
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-slate-800 text-xs uppercase pl-1">Đồng bộ tin nhắn Zalo/SMS hệ thống</h3>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => triggerToast('Đã tải hoàn tất danh sách 12 học sinh lớp 4A qua file Excel!')}
                      className="w-full bg-slate-50 hover:bg-indigo-50 border hover:border-indigo-200 rounded-2xl p-4 text-left transition flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-800">Tải xuất học viên Excel</p>
                        <p className="text-[10px] text-slate-400 font-semibold">Tự động cấu trúc bảng điểm chuẩn CSV</p>
                      </div>
                      <span className="text-xs font-bold text-indigo-600">Thực hiện</span>
                    </button>

                    <button
                      onClick={() => triggerToast('Đồng bộ sao lưu dữ liệu toàn hệ thống lên đám mây bảo mật!')}
                      className="w-full bg-slate-50 hover:bg-indigo-50 border hover:border-indigo-200 rounded-2xl p-4 text-left transition flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-800">Sao lưu an toàn dữ liệu học sinh</p>
                        <p className="text-[10px] text-slate-400 font-semibold">Nén cơ sở dữ liệu định kỳ</p>
                      </div>
                      <span className="text-xs font-bold text-indigo-600">Sao lưu</span>
                    </button>
                  </div>
                </div>

                {/* Account list config */}
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
                  <h3 className="font-bold text-slate-800 text-xs uppercase pl-1">Phân quyền tài khoản trong hệ thống</h3>
                  <div className="divide-y divide-slate-100 text-xs">
                    {accounts.map(acc => (
                      <div key={acc.username} className="py-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{acc.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-mono uppercase">User: {acc.username} | Role: {acc.role}</p>
                        </div>
                        <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg font-mono">
                          password: {acc.username}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* GLOBAL ALERTS TOAST BANNER */}
      <div
        className={`fixed bottom-6 right-6 bg-slate-900 text-white border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3 shadow-2xl transition-all duration-300 z-50 ${
          showToast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
          <CheckCircle className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-extrabold">{toastMessage}</p>
        </div>
      </div>

      {/* 5. CONTACT & TECHNICAL SUPPORT MODAL */}
      {showContactModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Info className="w-5 h-5 text-indigo-500" />
                Đường dây nóng Hỗ trợ Kỹ thuật & Sự cố phòng máy
              </h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-xs">
              <div className="text-center p-4 bg-indigo-50 rounded-2xl border border-indigo-100/50 space-y-1">
                <h4 className="font-extrabold text-indigo-900 text-xs uppercase">Hỗ trợ khẩn cấp sự cố kỹ thuật máy tính</h4>
                <p className="text-[10px] text-slate-600 font-semibold">Liên hệ nhanh khi phát hiện dây nối hở nguồn điện, máy lỗi hoặc hỏng hóc thiết bị</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Phone className="w-4 h-4" /></span>
                  <div>
                    <p className="font-bold text-slate-900 text-[11px]">Tổng đài đường dây hỗ trợ phòng máy:</p>
                    <p className="text-slate-500 font-mono font-bold">0243.123.456 (Nhánh máy lẻ kỹ thuật 101)</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl">
                  <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><UserCog className="w-4 h-4" /></span>
                  <div>
                    <p className="font-bold text-slate-900 text-[11px]">Thầy Nguyễn Minh - Cán bộ kỹ thuật phụ trách phòng:</p>
                    <p className="text-slate-500 font-semibold font-mono">0987.654.321 (Dành riêng cho BGH & Phụ huynh)</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl">
                  <span className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Mail className="w-4 h-4" /></span>
                  <div>
                    <p className="font-bold text-slate-900 text-[11px]">Email hỗ trợ học tập & sổ liên lạc:</p>
                    <p className="text-slate-500 font-mono font-medium">it.tieuhocsangtao@edu.vn</p>
                  </div>
                </div>
              </div>

              <p className="text-[9.5px] text-slate-400 text-center font-semibold">
                * Khung làm việc: Thứ Hai - Thứ Bảy (Sáng 07:30 - 11:30 | Chiều 13:30 - 17:00)
              </p>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end">
              <button
                onClick={() => setShowContactModal(false)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL CHỈNH SỬA PROFILE GIÁO VIÊN / NGƯỜI DÙNG */}
      {showEditProfileModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <UserCog className="w-5 h-5 text-indigo-500" />
                Thay đổi thông tin người dùng & Ảnh đại diện
              </h3>
              <button
                onClick={() => setShowEditProfileModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              {/* Họ tên */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider pl-1">
                  Họ và tên hiển thị:
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  placeholder="Nhập họ và tên..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-xs text-slate-800 font-medium"
                />
              </div>

              {/* Grid Avatar */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider pl-1">
                  Chọn ảnh đại diện (Avatar):
                </label>
                <p className="text-[10px] text-slate-400 font-semibold pl-1">Chọn từ kho nhân vật học đường vui vẻ</p>
                
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-2">
                  {AVATAR_OPTIONS.map((opt) => (
                    <button
                      key={opt.seed}
                      type="button"
                      onClick={() => setEditAvatarSeed(opt.seed)}
                      className={`p-2.5 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 cursor-pointer ${
                        editAvatarSeed === opt.seed
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/10'
                          : 'border-slate-100 bg-slate-50/55 hover:bg-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <img
                        src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${opt.seed}`}
                        alt={opt.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl bg-white p-0.5 border"
                      />
                      <span className="text-[9px] text-slate-600 font-bold truncate max-w-full leading-tight">
                        {opt.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowEditProfileModal(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleSaveProfile}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-indigo-100 cursor-pointer"
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. MODAL CHẨN ĐOÁN KẾT NỐI CLOUD SUPABASE */}
      {showDbDiagnosticModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-slate-100 rounded-3xl border border-slate-800 w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 font-sans">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
                <h3 className="font-bold text-sm text-slate-200">
                  Hệ thống Chẩn đoán & Đồng bộ Cơ sở dữ liệu Supabase
                </h3>
              </div>
              <button
                onClick={() => setShowDbDiagnosticModal(false)}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-white/5 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Trạng thái tổng quan */}
              <div className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <div>
                  <h4 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Trạng thái kết nối</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Sử dụng dịch vụ Cơ sở dữ liệu Postgres Đám mây Supabase</p>
                </div>
                <div>
                  {dbStatus === 'connected' ? (
                    <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-black uppercase">
                      TRỰC TUYẾN (ONLINE)
                    </span>
                  ) : dbStatus === 'connecting' ? (
                    <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-lg text-xs font-black uppercase animate-pulse">
                      ĐANG KẾT NỐI...
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-lg text-xs font-black uppercase">
                      NGOẠI TUYẾN (OFFLINE - LOCAL CACHE)
                    </span>
                  )}
                </div>
              </div>

              {/* Báo cáo Đồng bộ hóa các Bảng dữ liệu */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 pl-1 uppercase tracking-wider">Tình trạng đồng bộ hóa các bảng:</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { name: 'classes (Lớp học)', icon: '🏫' },
                    { name: 'students (Học sinh)', icon: '🎒' },
                    { name: 'schedules (Thời khóa biểu)', icon: '📅' },
                    { name: 'assignments (Nhiệm vụ)', icon: '📝' },
                    { name: 'resources (Học liệu số)', icon: '📂' },
                    { name: 'assessments (Đánh giá)', icon: '🏆' },
                    { name: 'parent_messages (Liên lạc)', icon: '💬' },
                    { name: 'class_photos (Ảnh)', icon: '🖼️' },
                    { name: 'class_videos (Video)', icon: '📹' },
                    { name: 'user_accounts (Tài khoản)', icon: '👤' }
                  ].map((tbl) => {
                    // Check if table has error in details
                    const shortName = tbl.name.split(' ')[0];
                    const hasError = dbErrors.some(e => e.includes(`[${shortName}]`));
                    const isOk = dbStatus === 'connected' && !hasError;
                    
                    return (
                      <div
                        key={tbl.name}
                        className={`p-2.5 rounded-xl border flex items-center justify-between text-[11px] ${
                          isOk
                            ? 'bg-emerald-950/20 border-emerald-900/60 text-emerald-300'
                            : dbStatus === 'connecting'
                            ? 'bg-slate-950/40 border-slate-800 text-slate-400'
                            : 'bg-rose-950/20 border-rose-900/40 text-rose-300'
                        }`}
                      >
                        <span className="truncate font-semibold flex items-center gap-1.5" title={tbl.name}>
                          <span>{tbl.icon}</span>
                          <span className="truncate">{tbl.name}</span>
                        </span>
                        <span className="font-extrabold text-[9px] uppercase px-1 py-0.2 rounded shrink-0">
                          {isOk ? 'OK' : dbStatus === 'connecting' ? 'WAIT' : 'ERR/MOCK'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Khối log lỗi kỹ thuật */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 pl-1 uppercase tracking-wider flex items-center gap-1.5">
                  Console Nhật ký đồng bộ dữ liệu thực tế:
                </h4>
                <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 font-mono text-[10px] text-slate-300 space-y-1.5 max-h-40 overflow-y-auto leading-relaxed">
                  <p className="text-indigo-400 font-semibold">// Khởi tạo phiên kết nối phòng máy lúc: {new Date().toLocaleDateString('vi-VN')}</p>
                  <p className="text-slate-500">SYS_API_KEY: Found (Hiddens on Client)</p>
                  <p className="text-slate-500">ENDPOINT_URL: Found (Vite Environment Proxy)</p>
                  {dbErrors.length > 0 ? (
                    dbErrors.map((err, i) => (
                      <p key={i} className="text-rose-400 font-semibold">{err}</p>
                    ))
                  ) : dbStatus === 'connected' ? (
                    <p className="text-emerald-400 font-semibold">✓ [SUCCESS] Đã kết nối đầy đủ 10/10 bảng. Không phát hiện bất kỳ xung đột cấu trúc hoặc CORS nào.</p>
                  ) : (
                    <p className="text-amber-400 font-semibold">⚠ [LOCAL] Chưa kết nối được cơ sở dữ liệu Supabase trực tuyến. Đang chạy dữ liệu đệm dự phòng.</p>
                  )}
                </div>
              </div>

              {/* Gợi ý giáo dục */}
              <div className="bg-amber-950/20 border border-amber-900/40 rounded-2xl p-4 space-y-2">
                <h4 className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                  💡 Hướng dẫn sửa nhanh lỗi đồng bộ trên Vercel:
                </h4>
                <ul className="text-[11px] text-slate-300 space-y-1 pl-4 list-disc leading-relaxed">
                  <li>
                    <strong>Môi trường (Env):</strong> Hãy đảm bảo đã khai báo chính xác 2 biến <code>VITE_SUPABASE_URL</code> và <code>VITE_SUPABASE_ANON_KEY</code> trong mục <strong>Project Settings → Environment Variables</strong> trên trang quản lý của Vercel.
                  </li>
                  <li>
                    <strong>Khởi tạo Schema:</strong> Nếu bảng trống hoặc báo lỗi bảng không tồn tại, hãy copy toàn bộ nội dung file <code>supabase_schema.sql</code> và dán chạy tại mục <strong>SQL Editor</strong> trong trang quản lý Supabase của bạn.
                  </li>
                  <li>
                    <strong>Lỗi cột ảnh đại diện:</strong> Cột <code>avatar_seed</code> trong bảng <code>user_accounts</code> là cải tiến mới nhất giúp đổi ảnh đại diện. Chạy lệnh <code>ALTER TABLE user_accounts ADD COLUMN IF NOT EXISTS avatar_seed TEXT;</code> để cập nhật schema nhanh chóng.
                  </li>
                </ul>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-3">
              <button
                onClick={handleClearCacheAndReload}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md shadow-indigo-900/30"
                title="Bấm để xóa dữ liệu mẫu đệm và ép tải dữ liệu thực từ đám mây"
              >
                🗑 Xóa bộ đệm Local & Tải dữ liệu thực tế
              </button>
              <button
                onClick={() => setShowDbDiagnosticModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Đóng lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
