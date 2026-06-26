/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Gamepad2, Heart, Video, Image as ImageIcon, Camera, Plus, Check, ArrowRight, Share2, PlayCircle, Eye } from 'lucide-react';
import { ClassPhoto, ClassVideo, UserRole } from '../types';

interface MediaHubProps {
  photos: ClassPhoto[];
  videos: ClassVideo[];
  onAddPhoto: (newPhoto: ClassPhoto) => void;
  onAddVideo: (newVideo: ClassVideo) => void;
  onLikePhoto: (id: number) => void;
  userRole: UserRole;
  fullName: string;
  showToast: (msg: string) => void;
}

export default function MediaHub({
  photos,
  videos,
  onAddPhoto,
  onAddVideo,
  onLikePhoto,
  userRole,
  fullName,
  showToast
}: MediaHubProps) {
  const [showPhotoForm, setShowPhotoForm] = useState(false);
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  const [showVideoForm, setShowVideoForm] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [duration, setDuration] = useState('');

  const handlePostPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTitle.trim()) return alert('Vui lòng nhập mô tả ảnh!');

    const fallbackUrls = [
      'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80'
    ];

    const newPhoto: ClassPhoto = {
      id: Date.now(),
      title: photoTitle.trim(),
      url: photoUrl.trim() || fallbackUrls[Math.floor(Math.random() * fallbackUrls.length)],
      author: fullName,
      likes: 1
    };

    onAddPhoto(newPhoto);
    setPhotoTitle('');
    setPhotoUrl('');
    setShowPhotoForm(false);
    showToast('Tải lên hình ảnh lớp học vui nhộn thành công lên thư viện giải trí!');
  };

  const handlePostVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) return alert('Vui lòng nhập mô tả video!');

    const newVideo: ClassVideo = {
      id: Date.now(),
      title: videoTitle.trim(),
      author: fullName,
      duration: duration.trim() || '2:30',
      views: 12
    };

    onAddVideo(newVideo);
    setVideoTitle('');
    setDuration('');
    setShowVideoForm(false);
    showToast('Tải lên liên kết khoảnh khắc video lớp học thành công!');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* HEADER SECTION */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Gamepad2 className="w-6 h-6 text-indigo-600" />
          Góc giải trí (Game & Media) lớp học siêu quậy
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Nơi học sinh và thầy cô chia sẻ những khoảnh khắc vui tươi, hình ảnh thi đua và các video hoạt động hài hước tại phòng máy Tin học.
        </p>
      </div>

      {/* PHOTO ALBUM CORNER */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2.5">
          <span className="bg-indigo-600 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5 uppercase tracking-wider">
            <Camera className="w-4 h-4" />
            Album ảnh vui nhộn từ lớp học
          </span>

          <button
            onClick={() => setShowPhotoForm(!showPhotoForm)}
            className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 py-1.5 px-3 rounded-xl flex items-center gap-1 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Đăng ảnh lớp</span>
          </button>
        </div>

        {/* POST PHOTO FORM */}
        {showPhotoForm && (
          <form onSubmit={handlePostPhoto} className="bg-white border border-indigo-100 p-5 rounded-3xl shadow-sm space-y-4 max-w-lg">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
              <Camera className="w-4 h-4 text-indigo-500" /> Chia sẻ khoảnh khắc ảnh lớp học trực tuyến
            </h4>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-500 font-bold block">Lời bình / tựa đề của bức ảnh:</label>
                <input
                  type="text"
                  value={photoTitle}
                  onChange={e => setPhotoTitle(e.target.value)}
                  placeholder="Ví dụ: Giờ rèn luyện tập lập trình game Scratch cười sảng khoái"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-500 font-bold block">Liên kết ảnh URL (Tùy chọn):</label>
                <input
                  type="text"
                  value={photoUrl}
                  onChange={e => setPhotoUrl(e.target.value)}
                  placeholder="Để trống để hệ thống cấp ảnh ngẫu nhiên rực rỡ"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:bg-white font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 text-xs pt-1">
              <button
                type="button"
                onClick={() => setShowPhotoForm(false)}
                className="px-3 py-1.5 rounded-xl font-bold text-slate-500"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-1.5 rounded-xl shadow-sm"
              >
                Đăng tải ngay
              </button>
            </div>
          </form>
        )}

        {/* GALLERIES GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {photos.map(p => (
            <div
              key={p.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition duration-200"
            >
              <div className="h-44 w-full overflow-hidden bg-slate-50 relative">
                <img
                  src={p.url}
                  alt={p.title}
                  className="w-full h-full object-cover hover:scale-105 transition duration-300 pointer-events-none"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-3 left-3 bg-slate-900/65 backdrop-blur-md text-white font-semibold text-[10px] px-2.5 py-1 rounded-lg">
                  Đăng bởi: {p.author}
                </span>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-xs font-bold text-slate-800 line-clamp-2 h-8 leading-snug">
                  {p.title}
                </p>
                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                  <button
                    onClick={() => onLikePhoto(p.id)}
                    className="text-xs font-extrabold text-rose-500 hover:text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition"
                  >
                    <Heart className="w-4 h-4 fill-rose-500" />
                    <span>Lượt thích ({p.likes})</span>
                  </button>
                  <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                    Hạnh kiểm tốt
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* VIDEO CORNER SECTION */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between border-b pb-2.5">
          <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5 uppercase tracking-wider">
            <Video className="w-4 h-4" />
            Video rèn luyện & tóm tắt lớp học vui
          </span>

          <button
            onClick={() => setShowVideoForm(!showVideoForm)}
            className="text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 py-1.5 px-3 rounded-xl flex items-center gap-1 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Chia sẻ video vui</span>
          </button>
        </div>

        {/* POST VIDEO FORM */}
        {showVideoForm && (
          <form onSubmit={handlePostVideo} className="bg-white border border-emerald-100 p-5 rounded-3xl shadow-sm space-y-4 max-w-lg">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
              <Video className="w-4 h-4 text-emerald-500" /> Đăng tải liên kết video tiết học chia sẻ
            </h4>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1 col-span-2">
                <label className="text-slate-500 font-bold block">Tựa đề tóm tắt video:</label>
                <input
                  type="text"
                  value={videoTitle}
                  onChange={e => setVideoTitle(e.target.value)}
                  placeholder="Ví dụ: Giờ thực hành kính VR thực tế ảo đầy tiếng cười"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-500 font-bold block">Thời lượng (phút:giây):</label>
                <input
                  type="text"
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  placeholder="Ví dụ: 1:45"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:bg-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 text-xs pt-1">
              <button
                type="button"
                onClick={() => setShowVideoForm(false)}
                className="px-3 py-1.5 rounded-xl font-bold text-slate-500"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-1.5 rounded-xl shadow-sm"
              >
                Chi sẻ ngay
              </button>
            </div>
          </form>
        )}

        {/* VIDEO CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {videos.map(v => (
            <div
              key={v.id}
              className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-emerald-400 group hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-48"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-100 transition-colors">
                    <PlayCircle className="w-6 h-6" />
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold font-mono bg-slate-100/80 px-2.5 py-0.5 rounded-lg">
                    Thời lượng: {v.duration}
                  </span>
                </div>
                <h4 className="font-extrabold text-slate-800 text-xs leading-snug line-clamp-2 pr-1">
                  {v.title}
                </h4>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-semibold truncate max-w-[120px]">
                  Người đăng: <strong className="text-slate-700 font-bold">{v.author}</strong>
                </span>

                <button
                  onClick={() => showToast(`Khởi động lớp phát âm thanh - chiếu video clip "${v.title}"!`)}
                  className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-sm shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Xem ngay</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
