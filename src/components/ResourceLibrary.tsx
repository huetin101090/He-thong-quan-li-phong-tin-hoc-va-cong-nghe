/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Library, TrendingUp, Sparkles, Download, PlayCircle, FileText, Gamepad2, Plus, ArrowRight, ExternalLink } from 'lucide-react';
import { LearningResource, UserRole } from '../types';

interface ResourceLibraryProps {
  resources: LearningResource[];
  onAddResource: (newRes: LearningResource) => void;
  userRole: UserRole;
  showToast: (msg: string) => void;
}

export default function ResourceLibrary({ resources, onAddResource, userRole, showToast }: ResourceLibraryProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'video' | 'document' | 'game'>('document');
  const [url, setUrl] = useState('');

  // Sắp xếp học liệu tải nhiều nhất
  const topDownloads = [...resources]
    .filter(r => r.downloads !== undefined)
    .sort((a, b) => (b.downloads || 0) - (a.downloads || 0));

  // Học liệu mới nhất
  const newestResources = resources.filter(r => r.isNew);

  const handleDownload = (res: LearningResource) => {
    showToast(`Bắt đầu tải tài nguyên: "${res.title}" về thiết bị...`);
  };

  const handleAddRes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return alert('Vui lòng nhập tiêu đề học liệu!');

    const newRes: LearningResource = {
      id: Date.now(),
      type,
      title,
      url: url || 'https://drive.google.com/mock-file',
      downloads: type !== 'game' ? Math.floor(Math.random() * 50) : undefined,
      isNew: true
    };

    onAddResource(newRes);
    setTitle('');
    setUrl('');
    setShowAddForm(false);
    showToast(`Đăng tải học liệu số "${title}" thành công lên thư viện trung tâm!`);
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Library className="w-6 h-6 text-indigo-600" />
            Thư viện học liệu số & Bản đồ tài nguyên
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Kho bài giảng điện tử, video hướng dẫn Scratch và các ứng dụng giáo viên biên soạn phục vụ học sinh rèn luyện.
          </p>
        </div>

        {(userRole === 'admin' || userRole === 'teacher') && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-2xl text-xs font-bold shadow-md shadow-indigo-100 flex items-center gap-1.5 transition self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm tài liệu số mới</span>
          </button>
        )}
      </div>

      {/* FORM THÊM HỌC LIỆU */}
      {showAddForm && (
        <form onSubmit={handleAddRes} className="bg-white rounded-3xl border border-indigo-100 p-6 shadow-sm space-y-4 max-w-xl animate-in fade-in slide-in-from-top-4 duration-200">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" /> Đăng tải tài nguyên số mới
          </h3>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 block">Tên/Tiêu đề học liệu:</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ví dụ: Tài liệu ôn thi Tin học học kỳ II chất lượng cao"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Loại hình học liệu:</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none"
                >
                  <option value="document">Tài liệu bài giảng (PDF / Word)</option>
                  <option value="video">Video bài giảng giải thích (Mp4)</option>
                  <option value="game">Trò chơi học lập trình Scratch</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Đường dẫn tài liệu:</label>
                <input
                  type="text"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="Để trống để sinh link drive mô phỏng"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:bg-white focus:border-indigo-500 font-mono"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-xl block"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl"
            >
              Cập nhật thư viện
            </button>
          </div>
        </form>
      )}

      {/* SECTION 1: HỌC LIỆU TẢI NHIỀU NHẤT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <span className="bg-indigo-600 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5 uppercase tracking-wider shadow-sm">
            <TrendingUp className="w-3.5 h-3.5" />
            Học liệu tải nhiều nhất
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">Tự động đề xuất theo lượng truy cập</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {topDownloads.slice(0, 4).map(r => (
            <div
              key={r.id}
              className="bg-white p-4 rounded-3xl border border-slate-200/80 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-50/50 transition-all flex flex-col justify-between h-44 shadow-sm relative overflow-hidden group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`p-2 rounded-xl ${r.type === 'video' ? 'bg-indigo-50 text-indigo-600' : 'bg-blue-50 text-blue-600'}`}>
                    {r.type === 'video' ? <PlayCircle className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 font-mono">
                    <Download className="w-3 h-3" /> {r.downloads} lượt tải
                  </span>
                </div>
                <h4 className="font-extrabold text-slate-800 text-xs leading-snug group-hover:text-indigo-600 transition-colors line-clamp-2">
                  {r.title}
                </h4>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[9px] text-indigo-500 font-semibold uppercase font-sans">
                  {r.type === 'video' ? 'Sản phẩm Video' : 'Tài liệu PDF/Word'}
                </span>
                <button
                  onClick={() => handleDownload(r)}
                  className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shrink-0"
                >
                  <Download className="w-3 h-3" />
                  <span>Tải về</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: HỌC LIỆU MỚI NHẤT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <span className="bg-amber-500 text-slate-900 text-[10px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5 uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Học liệu mới nhất
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">Cập nhập giảng dạy tuần học này</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {newestResources.map(r => (
            <div
              key={r.id}
              className="bg-white p-4 rounded-3xl border border-slate-200/80 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-50/30 transition-all flex flex-col justify-between h-44 shadow-sm relative overflow-hidden group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`p-2 rounded-xl ${
                    r.type === 'video' ? 'bg-amber-50 text-amber-600' : r.type === 'game' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'
                  }`}>
                    {r.type === 'video' ? (
                      <PlayCircle className="w-4 h-4" />
                    ) : r.type === 'game' ? (
                      <Gamepad2 className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </span>
                  <span className="text-[9px] font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded uppercase border border-amber-200/30">
                    Mới
                  </span>
                </div>
                <h4 className="font-extrabold text-slate-800 text-xs leading-snug group-hover:text-amber-600 transition-colors line-clamp-2">
                  {r.title}
                </h4>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[9px] text-amber-600 font-semibold uppercase">
                  {r.type === 'video' ? 'Bài giảng video' : r.type === 'game' ? 'Trò chơi rèn luyện' : 'Tài liệu hướng dẫn'}
                </span>
                <button
                  onClick={() => handleDownload(r)}
                  className="text-[10px] font-extrabold text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shrink-0"
                >
                  <ArrowRight className="w-3 h-3" />
                  <span>Truy cập</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
