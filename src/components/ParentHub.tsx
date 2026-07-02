/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, User, Star, MapPin, Laptop, ShieldCheck, Mail, Send, Check } from 'lucide-react';
import { Student, Assessment, ParentMessage } from '../types';

interface ParentHubProps {
  student?: Student;
  assessment?: Assessment;
  onSignAssessment: (studentId: number) => void;
  onSendMessage: (parentName: string, text: string) => void;
  parentMessages: ParentMessage[];
  showToast: (msg: string) => void;
  teacherName?: string;
  teacherAvatarSeed?: string;
}

export default function ParentHub({
  student,
  assessment,
  onSignAssessment,
  onSendMessage,
  parentMessages,
  showToast,
  teacherName = 'Thầy Nguyễn Minh',
  teacherAvatarSeed = 'teacher'
}: ParentHubProps) {
  const [msgText, setMsgText] = useState('');

  if (!student || !assessment) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-3xl border border-slate-100 shadow-xs space-y-3">
        <BookOpen className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
        <p className="font-semibold text-slate-700 text-xs">Đang tải thông tin học sinh hoặc chưa có dữ liệu học sinh trong lớp...</p>
        <p className="text-[10px] text-slate-400">Vui lòng kiểm tra lại trạng thái kết nối cơ sở dữ liệu Supabase.</p>
      </div>
    );
  }

  const handleSign = () => {
    onSignAssessment(student.id);
    showToast(`Ký điện tử đã chuyển tới Thầy giáo bộ môn chủ nhiệm!`);
  };

  const handleSendMsgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return alert('Vui lòng điền nội dung tin nhắn!');

    onSendMessage('Mẹ Lê Minh Quân', msgText.trim());
    setMsgText('');
    showToast('Đã chuyển tiếp phản hồi của Phụ huynh đến Sổ tay giáo viên bộ môn!');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-tr from-indigo-900 to-indigo-950 p-6 rounded-3xl text-white shadow-sm space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10">
          <BookOpen className="w-32 h-32 text-indigo-400" />
        </div>
        <span className="bg-white/20 text-white text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider block w-fit border border-white/10">
          Cổng thông tin phụ huynh học sinh
        </span>
        <h2 className="text-xl font-extrabold tracking-tight">Sổ liên lạc học tập tuần này: em {student.name}</h2>
        <p className="text-xs text-indigo-200 leading-normal max-w-xl">
          Nơi giáo viên cập nhật phản ánh rèn luyện thực hành máy tính và sổ tay hạnh kiểm lớp học tin học định kỳ.
        </p>
      </div>

      {/* THREE STAT COLS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Weekly Score */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 text-center">
          <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide">Điểm rèn luyện rùa LOGO tuần học</h3>
          <div className="text-5xl font-black text-indigo-600 font-mono py-2">{assessment.score}</div>
          <span className="bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full text-xs font-bold border border-indigo-100">
            Học lực: Xuất Sắc
          </span>
        </div>

        {/* Stars accumulation */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 text-center flex flex-col justify-between">
          <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide">Số sao Vàng thi đua của bé</h3>
          <div className="flex items-center justify-center gap-1.5 text-4xl text-amber-500 py-2 font-mono font-bold">
            <Star className="w-8 h-8 fill-amber-400 text-amber-400" />
            <span>{student.stars}</span>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold leading-normal">
            Bé đạt thành tích cộng sao thi đua gõ phím nhanh và lập trình Scratch sáng tạo nhất lớp.
          </p>
        </div>

        {/* Seating Assignment info */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between text-left">
          <div className="space-y-1.5">
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide mb-2">Vị trí phòng thực hành của bè</h3>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-indigo-500" />
              Chỗ ngồi máy: <strong className="text-indigo-600 font-mono text-sm">{student.seat}</strong>
            </p>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <Laptop className="w-4 h-4 text-indigo-500" />
              Thiết bị chính: <strong className="text-indigo-600 font-mono">PC-ROOM1-M01</strong>
            </p>
          </div>
          <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100/50 px-3 py-1 rounded-full block w-fit font-bold font-mono">
            Trạng thái máy: TỐT
          </span>
        </div>
      </div>

      {/* TEACHER EVALUATION CARD */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <img
            src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${teacherAvatarSeed}`}
            alt="Teacher"
            className="w-10 h-10 rounded-xl bg-slate-100 p-0.5 border"
          />
          <div>
            <h4 className="font-extrabold text-slate-900 text-xs">Phê chuẩn & Nhận xét từ {teacherName} (Giáo viên Tin học):</h4>
            <p className="text-[10px] text-slate-400 font-semibold font-sans">Được cập nhật gần đây nhất</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border p-4 rounded-2xl border-slate-100 font-semibold">
          "{assessment.comment}"
        </p>

        {/* ELECTRONIC SIGNATURE SECTION */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-xs font-bold text-slate-800 flex items-center justify-center sm:justify-start gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Ký xác nhận kết quả đã xem của phụ huynh
            </p>
            <p className="text-[10px] text-slate-400 font-semibold">Chuyển tiếp đến cổng liên kết báo bài rèn luyện tuần của giáo viên.</p>
          </div>

          {assessment.parentSigned ? (
            <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100/50 flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              <span>Phụ huynh đã duyệt ký tuần học</span>
            </span>
          ) : (
            <button
              onClick={handleSign}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-5 rounded-2xl shadow-md shadow-indigo-100 transition-all flex items-center gap-1.5 shrink-0"
            >
              Ký duyệt điện tử gửi thầy
            </button>
          )}
        </div>
      </div>

      {/* PARENT CHAT BOX COMMENT */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
          <Mail className="w-4 h-4 text-indigo-500" />
          Góc đóng góp trao đổi ý kiến đến Nhà trường / Thầy bộ môn
        </h3>

        <form onSubmit={handleSendMsgSubmit} className="space-y-3">
          <textarea
            value={msgText}
            onChange={e => setMsgText(e.target.value)}
            placeholder="Mẹ viết tin nhắn vào đây gửi cho cô/thầy..."
            className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-2xl p-3 outline-none text-xs text-slate-700"
            rows={3}
          />
          <div className="flex items-center justify-end">
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2 px-4 rounded-xl flex items-center gap-1 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi phản hồi nhanh</span>
            </button>
          </div>
        </form>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <p className="text-[10px] uppercase font-bold tracking-wide text-slate-400 pl-1">Tin nhắn lịch sử</p>
          <div className="space-y-2">
            {parentMessages.map(m => (
              <div key={m.id} className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs">
                <div className="flex justify-between items-center pb-1">
                  <span className="font-extrabold text-indigo-600 text-[11px]">{m.parentName}</span>
                  <span className="text-slate-400 font-semibold text-[10px]">{m.date}</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">"{m.msg}"</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
