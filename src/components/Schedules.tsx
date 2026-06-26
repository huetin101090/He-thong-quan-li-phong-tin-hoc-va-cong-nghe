/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Plus, Trash2, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';
import { Schedule, UserRole } from '../types';

interface SchedulesProps {
  schedules: Schedule[];
  onAddSchedule: (newSch: Schedule) => void;
  onRemoveSchedule: (id: number) => void;
  userRole: UserRole;
  showToast: (msg: string) => void;
}

export default function Schedules({
  schedules,
  onAddSchedule,
  onRemoveSchedule,
  userRole,
  showToast
}: SchedulesProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'lesson' | 'exam'>('lesson');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [room, setRoom] = useState('Phòng máy 1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return alert('Vui lòng điền nội dung kế hoạch!');
    if (!date.trim()) return alert('Vui lòng nhập ngày thực hiện!');
    if (!time.trim()) return alert('Vui lòng nhập giờ diễn ra!');

    const newSch: Schedule = {
      id: Date.now(),
      classId: 1,
      type,
      title: title.trim(),
      date: date.trim(),
      time: time.trim(),
      room
    };

    onAddSchedule(newSch);
    setTitle('');
    setDate('');
    setTime('');
    setShowForm(false);
    showToast(`Đăng tải kế hoạch phòng máy mới "${title}" thành công!`);
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-600" />
            Kế hoạch dạy & Lịch thi phòng thực hành
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Lịch thi định kỳ và thời khóa biểu vận hành các phòng máy Tin học chuẩn quốc tế lớp 4A, 5B.
          </p>
        </div>

        {(userRole === 'admin' || userRole === 'teacher') && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-2xl text-xs font-bold shadow-md shadow-indigo-100 flex items-center gap-1.5 transition self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm sự kiện phòng máy</span>
          </button>
        )}
      </div>

      {/* NEW EVENT DIALOG FORM */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-indigo-100 p-6 shadow-sm space-y-4 max-w-xl animate-in fade-in slide-in-from-top-4 duration-200">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-indigo-500" /> Lên lịch học / lịch thi phòng máy
          </h3>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 block">Nội dung tóm tắt:</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ví dụ: Kiểm tra cuối kỳ II lập trình Scratch thiết kế game"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Vị trí phòng học máy:</label>
                <select
                  value={room}
                  onChange={e => setRoom(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none"
                >
                  <option value="Phòng máy 1">Phòng thực hành số 1</option>
                  <option value="Phòng máy 2">Phòng thực hành số 2</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Phân loại lịch:</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none"
                >
                  <option value="lesson">Buổi học thực hành chính khóa</option>
                  <option value="exam">Kiểm tra chất lượng định kỳ / Thi môn</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Khung thời gian:</label>
                <input
                  type="text"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  placeholder="Ví dụ: 08:30 - 09:45"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Ngày diễn ra:</label>
                <input
                  type="text"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  placeholder="Ví dụ: 25/06/2026 hoặc Thứ Năm hàng tuần"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-xl block"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl"
            >
              Phân bổ sự kiện
            </button>
          </div>
        </form>
      )}

      {/* EVENT ITEMS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {schedules.map(s => {
          const isExam = s.type === 'exam';

          return (
            <div
              key={s.id}
              className="bg-white p-5 rounded-3xl border border-slate-200/80 hover:border-indigo-400 group hover:shadow-lg hover:shadow-indigo-50/20 transition-all shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-3 py-1 text-[9px] font-extrabold rounded-full border ${
                      isExam
                        ? 'bg-rose-50 text-rose-600 border-rose-100'
                        : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                    } uppercase tracking-wider`}
                  >
                    {isExam ? 'LỊCH THI ĐỊNH KỲ' : 'TIẾT THỰC HÀNH CHÍNH KHÓA'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-bold flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5" /> {s.time}
                  </span>
                </div>
                <h3 className="font-extrabold text-slate-900 leading-snug text-sm group-hover:text-indigo-600 transition-colors">
                  {s.title}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                <span className="flex items-center gap-1.5 font-bold text-[11px]">
                  <MapPin className="w-4 h-4 text-indigo-500" /> {s.room}
                </span>

                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-slate-800 bg-slate-50 px-2 py-1 rounded border border-slate-200/30 text-[10px]">
                    {s.date}
                  </span>

                  {(userRole === 'admin' || userRole === 'teacher') && (
                    <button
                      onClick={() => onRemoveSchedule(s.id)}
                      className="text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition"
                      title="Hủy lịch này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
