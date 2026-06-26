/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Award, Search, Save, CheckCircle2, User, Star, ClipboardList } from 'lucide-react';
import { Student, Assessment, ClassInfo } from '../types';

interface GradeManagementProps {
  students: Student[];
  assessments: Assessment[];
  onSaveGrade: (studentId: number, score: number, comment: string) => void;
  classes: ClassInfo[];
  selectedClassId: number;
  userRole: string;
  showToast: (msg: string) => void;
}

export default function GradeManagement({
  students,
  assessments,
  onSaveGrade,
  classes,
  selectedClassId,
  userRole,
  showToast
}: GradeManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingScores, setEditingScores] = useState<{ [studentId: number]: string }>({});
  const [editingComments, setEditingComments] = useState<{ [studentId: number]: string }>({});

  const filteredStudents = students.filter(
    s =>
      s.classId === selectedClassId &&
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSave = (studentId: number, name: string) => {
    // Tìm điểm số và nhận xét hiện tại hoặc lấy từ input
    const scoreVal = editingScores[studentId];
    const commentVal = editingComments[studentId];

    // Mặc định ban đầu nếu không sửa gì cả
    const existingAssess = assessments.find(a => a.studentId === studentId && a.term === 'weekly');
    const finalScore = scoreVal !== undefined ? parseFloat(scoreVal) : (existingAssess ? existingAssess.score : 9.0);
    const finalComment = commentVal !== undefined ? commentVal : (existingAssess ? existingAssess.comment : 'Bé chú ý thực hành tốt, thao tác nhanh.');

    if (isNaN(finalScore) || finalScore < 0 || finalScore > 10) {
      alert('Vui lòng nhập điểm số hợp lệ từ 0 đến 10!');
      return;
    }

    onSaveGrade(studentId, finalScore, finalComment);
    showToast(`Đã lưu cập nhật Điểm rèn luyện hàng tuần của em "${name}": ${finalScore}đ.`);
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Award className="w-6 h-6 text-indigo-600" />
          Bảng điểm thực hành Tin học & Nhận xét Định kỳ
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Nhập kết quả rèn luyện thực hành, chấm điểm số tuần học này và gửi nhận xét đến phụ huynh.
        </p>
      </div>

      {/* FILTER & SEARCH */}
      <div className="flex flex-col sm:flex-row shadow-sm bg-white p-4 rounded-2xl border border-slate-200/80 justify-between items-center gap-4">
        <div className="relative w-full sm:w-72">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Tìm theo họ tên học sinh..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition"
          />
        </div>

        <div className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 flex items-center gap-1.5 self-end sm:self-auto">
          <ClipboardList className="w-4 h-4" />
          <span>Tổng số sổ điểm lớp: {filteredStudents.length} học sinh</span>
        </div>
      </div>

      {/* GRADE TABLE DISPLAY */}
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                <th className="p-4">Mã số HS</th>
                <th className="p-4">Họ và Tên</th>
                <th className="p-4 text-center">Sao thi đua</th>
                <th className="p-4 text-center w-24">Điểm tuần này</th>
                <th className="p-4">Nhận xét rèn luyện Tuần</th>
                {(userRole === 'admin' || userRole === 'teacher') && <th className="p-4 text-center w-28">Thao tác</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredStudents.map(student => {
                // Lấy kết quả rèn luyện tuần học từ assessment
                const report = assessments.find(
                  a => a.studentId === student.id && a.term === 'weekly'
                ) || { score: 9.0, comment: 'Bé chú ý thực hành tốt, thao tác gõ mười ngón nhanh nhẹn.' };

                const currentScoreInput = editingScores[student.id] !== undefined
                  ? editingScores[student.id]
                  : report.score.toString();

                const currentCommentInput = editingComments[student.id] !== undefined
                  ? editingComments[student.id]
                  : report.comment;

                return (
                  <tr key={student.id} className="hover:bg-slate-50/40 transition">
                    <td className="p-4 font-mono font-bold text-slate-500">{student.code}</td>
                    <td className="p-4 font-extrabold text-slate-950">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{student.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-mono font-bold inline-flex items-center gap-1 text-[11px]">
                        ★ {student.stars}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {(userRole === 'admin' || userRole === 'teacher') ? (
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="10"
                          placeholder="Chưa điểm"
                          value={currentScoreInput}
                          onChange={e =>
                            setEditingScores({
                              ...editingScores,
                              [student.id]: e.target.value
                            })
                          }
                          className="w-16 text-center border border-slate-200 rounded-xl py-1.5 px-2 font-mono font-bold text-slate-800 focus:border-indigo-500"
                        />
                      ) : (
                        <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                          {report.score}đ
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {(userRole === 'admin' || userRole === 'teacher') ? (
                        <input
                          type="text"
                          placeholder="Phê bình rèn luyện lý thuyết và thực hiện máy..."
                          value={currentCommentInput}
                          onChange={e =>
                            setEditingComments({
                              ...editingComments,
                              [student.id]: e.target.value
                            })
                          }
                          className="w-full border border-slate-200 rounded-xl py-1.5 px-3 text-slate-700 focus:border-indigo-500 text-xs"
                        />
                      ) : (
                        <p className="text-slate-600 italic font-medium leading-relaxed truncate max-w-sm">
                          "{report.comment}"
                        </p>
                      )}
                    </td>
                    {(userRole === 'admin' || userRole === 'teacher') && (
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleSave(student.id, student.name)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl font-bold font-sans transition-all flex items-center justify-center gap-1 w-full text-[10px]"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Lưu điểm</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
