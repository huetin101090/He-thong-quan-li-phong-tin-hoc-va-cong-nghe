/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LayoutGrid, Star, Award, AlertTriangle, Monitor, Plus, CheckCircle2, UserPlus, Trash, Laptop } from 'lucide-react';
import { Student, ClassInfo } from '../types';

interface LabSeatingProps {
  students: Student[];
  classes: ClassInfo[];
  selectedClassId: number;
  onSelectClass: (id: number) => void;
  onPraiseStudent: (id: number) => void;
  onTogglePcStatus: (id: number) => void;
  onAddStudent: (newStudent: Student) => void;
  onRemoveStudent: (id: number) => void;
  userRole: string;
  showToast: (msg: string) => void;
}

export default function LabSeating({
  students,
  classes,
  selectedClassId,
  onSelectClass,
  onPraiseStudent,
  onTogglePcStatus,
  onAddStudent,
  onRemoveStudent,
  userRole,
  showToast
}: LabSeatingProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [seat, setSeat] = useState('');

  const currentClass = classes.find(c => c.id === selectedClassId) || classes[0];
  const filteredStudents = currentClass ? students.filter(s => s.classId === currentClass.id) : [];

  if (!currentClass) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-3xl border border-slate-100 shadow-xs space-y-3">
        <Monitor className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
        <p className="font-semibold text-slate-700 text-xs">Đang tải danh sách lớp học hoặc chưa có lớp học nào...</p>
        <p className="text-[10px] text-slate-400">Vui lòng kiểm tra lại trạng thái kết nối cơ sở dữ liệu Supabase.</p>
      </div>
    );
  }

  const handlePraise = (student: Student) => {
    onPraiseStudent(student.id);
  };

  const handleTogglePc = (student: Student) => {
    onTogglePcStatus(student.id);
  };

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return alert('Vui lòng điền tên học sinh!');
    if (!code.trim()) return alert('Vui lòng nhập MSHS!');

    const parsedSeat = seat.trim() || `Máy-${filteredStudents.length + 1}`;

    const newStudent: Student = {
      id: Date.now(),
      name: name.trim(),
      code: code.trim().toUpperCase(),
      seat: parsedSeat,
      row: Math.ceil((filteredStudents.length + 1) / 4),
      col: ((filteredStudents.length) % 4) + 1,
      status: 'good',
      stars: 0,
      classId: selectedClassId,
      pc_status: 'good'
    };

    onAddStudent(newStudent);
    setName('');
    setCode('');
    setSeat('');
    setShowAddForm(false);
    showToast(`Đăng ký học sinh mới "${name}" gán chỗ ngồi ${parsedSeat} thành công!`);
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-indigo-600" />
            Sơ đồ máy phòng thực hành Tin học & Công nghệ
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Chọn lớp học để tải danh sách học sinh và theo dõi trạng thái thiết bị thực tế để kịp thời xử lý kỹ thuật.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">Chọn Lớp học:</label>
          <select
            value={selectedClassId}
            onChange={e => onSelectClass(Number(e.target.value))}
            className="text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.room})
              </option>
            ))}
          </select>

          {(userRole === 'admin' || userRole === 'teacher') && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl hover:shadow-md transition text-xs font-bold flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Thêm học sinh</span>
            </button>
          )}
        </div>
      </div>

      {/* QUICK STATUS GUIDE */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between shadow-sm flex-wrap gap-4 text-xs font-semibold text-slate-600">
        <div className="flex items-center gap-6 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Máy tốt
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span> Máy lỗi đang sửa
          </span>
          <span className="flex items-center gap-1.5">
            <Laptop className="w-4 h-4 text-indigo-600" /> Vị trí cố định lớp {currentClass.name}
          </span>
        </div>
        <span className="text-indigo-600 bg-indigo-50/80 border border-indigo-100/50 px-3 py-1 rounded-full text-[10px] font-bold">
          Sơ đồ: Phòng máy thực tế {currentClass.room === 'Phòng máy 1' ? 'Lưới 4x3 máy song song' : 'Lưới 4x4 máy'}
        </span>
      </div>

      {/* FORM THÊM HỌC SĨ TO SEATING */}
      {showAddForm && (
        <form onSubmit={handleAddStudentSubmit} className="bg-white border border-indigo-100 p-6 rounded-3xl shadow-sm space-y-4 max-w-lg animate-in fade-in slide-in-from-top-4 duration-200">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-indigo-500" /> Thêm học sinh gán máy mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Họ và tên:</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">MSHS:</label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="HS4A13"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white uppercase font-mono font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Chỗ ngồi máy:</label>
              <input
                type="text"
                value={seat}
                onChange={e => setSeat(e.target.value)}
                placeholder="Máy-13"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1 text-xs">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 hover:bg-slate-100 rounded-xl font-bold text-slate-600"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-1.5 rounded-xl"
            >
              Lưu học sinh
            </button>
          </div>
        </form>
      )}

      {/* SEATING CHART GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredStudents.map(student => {
          const isBroken = student.pc_status === 'broken';

          return (
            <div
              key={student.id}
              className={`p-4 rounded-3xl bg-white border flex flex-col justify-between h-40 transition-all shadow-sm ${
                isBroken
                  ? 'border-rose-200 hover:border-rose-400 hover:shadow-lg hover:shadow-rose-50/20'
                  : 'border-slate-200 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-50/20'
              }`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg border ${
                    isBroken
                      ? 'bg-rose-50 text-rose-600 border-rose-100'
                      : 'bg-slate-50 text-slate-600 border-slate-100'
                  } font-mono`}
                >
                  {student.seat}
                </span>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold text-slate-700 bg-amber-50 border border-amber-200/55 px-2 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="font-mono text-slate-900 font-bold">{student.stars}</span>
                  </span>
                </div>
              </div>

              <div className="my-2 select-none">
                <p className="text-xs font-extrabold text-slate-800 tracking-tight truncate">
                  {student.name}
                </p>
                <p className="text-[10px] text-slate-400 font-bold font-mono mt-0.5">
                  MÃ HS: {student.code}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px]">
                {(userRole === 'admin' || userRole === 'teacher') ? (
                  <>
                    <button
                      onClick={() => handlePraise(student)}
                      className="font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-1.5 rounded-lg transition-all flex items-center gap-1"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Khen thưởng</span>
                    </button>

                    <button
                      onClick={() => handleTogglePc(student)}
                      className={`font-bold py-1.5 px-2 rounded-lg transition-all ${
                        isBroken
                          ? 'text-emerald-600 hover:text-emerald-800 bg-emerald-50'
                          : 'text-rose-500 hover:text-rose-700 bg-rose-50'
                      }`}
                    >
                      {isBroken ? 'Xác nhận sửa tốt' : 'Báo thiết bị lỗi'}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-slate-400 font-semibold italic">Phòng thực hành</span>
                    <span
                      className={`font-extrabold px-2 py-1 rounded-md ${
                        isBroken ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {isBroken ? 'Thiết bị hỏng' : 'Sử dụng tốt'}
                    </span>
                  </>
                )}

                {userRole === 'admin' && (
                  <button
                    onClick={() => onRemoveStudent(student.id)}
                    className="p-1 hover:bg-rose-50 rounded text-rose-500 hover:text-rose-700 transition"
                    title="Xóa khỏi chỗ ngồi"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
