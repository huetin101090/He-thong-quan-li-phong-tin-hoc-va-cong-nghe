/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Key, Eye, EyeOff, LogIn, Sparkles, User, Info, CheckCircle2 } from 'lucide-react';
import { UserRole, UserAccount } from '../types';

interface AdminLoginProps {
  onLoginSuccess: (account: UserAccount) => void;
  accountsList: UserAccount[];
  currentAccount: UserAccount | null;
  onLogout: () => void;
}

export default function AdminLogin({ onLoginSuccess, accountsList, currentAccount, onLogout }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [selectedRoleHint, setSelectedRoleHint] = useState<UserRole>('teacher');

  const teacherAcc = accountsList.find(a => a.role === 'teacher');
  const studentAcc = accountsList.find(a => a.role === 'student');
  const parentAcc = accountsList.find(a => a.role === 'parent');

  const teacherName = teacherAcc ? teacherAcc.fullName : 'Thầy Nguyễn Minh';
  const studentName = studentAcc ? studentAcc.fullName : 'Bé Lê Minh Quân';
  const parentName = parentAcc ? parentAcc.fullName : 'Mẹ Lê Minh Quân';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Vui lòng nhập tên tài khoản!');
      return;
    }

    if (!password.trim()) {
      setError('Vui lòng nhập mật khẩu!');
      return;
    }

    // Cơ chế đăng nhập đơn giản: mật khẩu trùng tên tài khoản để cực kì dễ dùng và tiện lợi trong môi trường demo/preview
    const targetAccount = accountsList.find(
      acc => acc.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (targetAccount && password.trim() === targetAccount.username) {
      onLoginSuccess(targetAccount);
      setUsername('');
      setPassword('');
    } else {
      setError('Tên đăng nhập hoặc mật khẩu không đúng! Hãy xem hướng dẫn tài khoản phía dưới.');
    }
  };

  const selectQuickHint = (role: UserRole) => {
    setSelectedRoleHint(role);
    setUsername(role);
    setPassword(role);
  };

  if (currentAccount) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm flex flex-col items-center text-center space-y-6 max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
          <Shield className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-200/50 inline-block">
            Đã đăng nhập thành công
          </span>
          <h3 className="text-xl font-bold text-slate-900">{currentAccount.fullName}</h3>
          <p className="text-xs text-slate-500 font-mono">Vai trò hoạt động: {currentAccount.role.toUpperCase()}</p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 w-full text-xs text-left text-slate-600 space-y-2">
          <p className="font-bold text-slate-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Đặc quyền truy cập của bạn:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-1">
            {currentAccount.role === 'admin' && (
              <>
                <li>Quản lý danh sách tài khoản học sinh & giáo viên</li>
                <li>Xem tổng quan hiệu suất và cấu hình hệ thống</li>
                <li>Tải dữ liệu Excel, quản lý học liệu và bài tập</li>
              </>
            )}
            {currentAccount.role === 'teacher' && (
              <>
                <li>Chấm điểm rèn luyện và phê bình nhận xét định kỳ</li>
                <li>Sắp xếp, quản lý sơ đồ máy phòng thực hành tin học</li>
                <li>Gửi thông báo kết quả tuần trực tiếp tới phụ huynh</li>
              </>
            )}
            {currentAccount.role === 'student' && (
              <>
                <li>Làm bài tập lý thuyết, bài trắc nghiệm nộp điểm số</li>
                <li>Thi đấu luyện gõ phím nhanh 10 ngón nhận sao vàng</li>
                <li>Xem sơ đồ vị trí máy tính được phân công</li>
              </>
            )}
            {currentAccount.role === 'parent' && (
              <>
                <li>Xem sổ liên lạc tuần, điểm thi và nhận xét của thầy</li>
                <li>Ký xác nhận chữ ký điện tử trực tuyến gửi giáo viên</li>
                <li>Gửi thông điệp khẩn cấp, phản hồi cho cô chủ nhiệm</li>
              </>
            )}
          </ul>
        </div>

        <button
          onClick={onLogout}
          className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-3 rounded-2xl text-xs transition duration-200"
        >
          Đăng xuất tài khoản
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 max-w-4xl mx-auto w-full">
      {/* Form LogIn */}
      <div className="md:col-span-7 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <span className="bg-indigo-50 text-indigo-700 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-indigo-100 inline-block">
            Cổng xác thực
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            Đăng nhập Quản trị Hệ thống
          </h2>
          <p className="text-xs text-slate-500">
            Cổng truy cập phân quyền dành cho Cán bộ Quản trị viên, Giáo viên, Học sinh và Phụ huynh.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block pl-1">Tên tài khoản:</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Ví dụ: teacher, admin"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block pl-1">Mật khẩu xác thực:</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Key className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu tương ứng..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-10 text-xs font-mono font-bold text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && <p className="text-xs text-rose-500 font-bold bg-rose-50/50 p-2.5 rounded-lg border border-rose-100">{error}</p>}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-2xl text-xs shadow-md shadow-indigo-100 flex items-center justify-center gap-2 transition"
          >
            <LogIn className="w-4 h-4" />
            <span>Xác thực & Tiến vào hệ thống</span>
          </button>
        </form>
      </div>

      {/* Quick guide and account reference */}
      <div className="md:col-span-5 flex flex-col justify-between space-y-6">
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm space-y-4 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10">
            <Sparkles className="w-24 h-24 text-white" />
          </div>
          <div className="space-y-1.5 relative z-10">
            <h3 className="font-bold text-sm text-indigo-300">Tải khoản mẫu trải nghiệm</h3>
            <p className="text-[11px] text-slate-400 leading-normal">
              Mỗi vai trò được bảo mật thông qua tên đăng nhập riêng biệt. Nhấp phím tắt nhanh bên dưới để tự động điền sẵn tài khoản hệ thống:
            </p>
          </div>

          <div className="space-y-2 relative z-10">
            <button
              onClick={() => selectQuickHint('admin')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition ${
                selectedRoleHint === 'admin'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500 text-slate-900 font-black">ADMIN</span>
                <span className="font-bold">Quản trị viên IT</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">username: admin / pass: admin</span>
            </button>

            <button
              onClick={() => selectQuickHint('teacher')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition ${
                selectedRoleHint === 'teacher'
                  ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500 text-white font-black">TEACHER</span>
                <span className="font-bold">{teacherName}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">username: teacher / pass: teacher</span>
            </button>

            <button
              onClick={() => selectQuickHint('student')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition ${
                selectedRoleHint === 'student'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500 text-white font-black">STUDENT</span>
                <span className="font-bold">{studentName}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">username: student / pass: student</span>
            </button>

            <button
              onClick={() => selectQuickHint('parent')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition ${
                selectedRoleHint === 'parent'
                  ? 'bg-blue-500/20 border-blue-500 text-blue-200'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500 text-white font-black">PARENT</span>
                <span className="font-bold">{parentName}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">username: parent / pass: parent</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5 pl-1">
            <Info className="w-4 h-4 text-slate-400" />
            Lưu ý an toàn bảo mật
          </h4>
          <p className="text-[11px] text-slate-500 leading-relaxed pl-1">
            Mật khẩu chính thức ban đầu trùng tên tài khoản đăng nhập để đơn giản hóa quá trình dùng thử nghiệm. Quản trị hệ thống khuyến nghị người sử dụng đổi mật khẩu định kỳ trong mục Quản trị người dùng.
          </p>
        </div>
      </div>
    </div>
  );
}
