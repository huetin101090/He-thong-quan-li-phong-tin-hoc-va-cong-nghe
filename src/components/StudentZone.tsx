/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Edit3, MapPin, Trophy, Star, Gamepad2, Play, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { Student, Assignment } from '../types';

interface StudentZoneProps {
  student?: Student;
  assignments: Assignment[];
  onCompleteAssignment: (id: number, score: number) => void;
  onAwardStars: (amount: number) => void;
  showToast: (msg: string) => void;
  studentsList: Student[];
}

export default function StudentZone({
  student,
  assignments,
  onCompleteAssignment,
  onAwardStars,
  showToast,
  studentsList
}: StudentZoneProps) {
  const [activeTab, setActiveTab] = useState<'homework' | 'seating' | 'typing'>('homework');
  const [selectedQuiz, setSelectedQuiz] = useState<Assignment | null>(null);
  
  // Trạng thái câu hỏi của bài kiểm tra an toàn thông tin
  const [quizAnswer, setQuizAnswer] = useState('');
  
  // Trạng thái Trò chơi gõ phím nhanh
  const [gameState, setGameState] = useState<'idle' | 'running' | 'finished'>('idle');
  const [word, setWord] = useState('SCRATCH');
  const [inputValue, setInputValue] = useState('');
  const [gameScore, setGameScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);

  const wordList = ['SCRATCH', 'KEYBOARD', 'INTERNET', 'ROBOTICS', 'WINDOWS', 'COMPUTERS', 'LAPTOP', 'LOGIC', 'WEBSITE', 'CODING'];

  // Đếm ngược cho Game gõ phím
  useEffect(() => {
    let timerID: any;
    if (gameState === 'running' && timeLeft > 0) {
      timerID = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (gameState === 'running' && timeLeft === 0) {
      setGameState('finished');
      // Thưởng sao thi đua dựa trên điểm số (Ví dụ: mỗi 20 điểm được 1 sao)
      const starsToAward = Math.max(1, Math.floor(gameScore / 20));
      onAwardStars(starsToAward);
      showToast(`Trò chơi kết thúc! Bạn ghi được ${gameScore} điểm và nhận thêm ${starsToAward} Sao vàng thi đua!`);
    }
    return () => clearTimeout(timerID);
  }, [gameState, timeLeft]);

  const startTypingGame = () => {
    setGameState('running');
    setGameScore(0);
    setTimeLeft(15);
    setWord(wordList[Math.floor(Math.random() * wordList.length)]);
    setInputValue('');
  };

  const handleKeyPress = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase().trim();
    setInputValue(e.target.value);

    if (val === word) {
      setGameScore(gameScore + 10);
      setInputValue('');
      setWord(wordList[Math.floor(Math.random() * wordList.length)]);
      showToast('+10 điểm gõ phím!');
    }
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizAnswer) {
      alert('Vui lòng chọn một phương án trả lời!');
      return;
    }

    if (quizAnswer === 'C') {
      onCompleteAssignment(2, 10); // Bài trắc nghiệm ID=2 đạt 10 điểm
      onAwardStars(3); // Cộng thêm 3 sao thưởng thi đua trực tiếp
      setSelectedQuiz(null);
      showToast('Tuyệt vời! Bạn đã trả lời đúng cấu hỏi, đạt điểm 10/10 và giành được 3 Sao vàng!');
    } else {
      showToast('Câu trả lời chưa chính xác. Hãy bình tĩnh chọn phương án an toàn nhất và làm lại nhé!');
    }
  };

  if (!student) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-3xl border border-slate-100 shadow-xs space-y-3">
        <Trophy className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
        <p className="font-semibold text-slate-700 text-xs">Đang tải thông tin học sinh hoặc chưa có dữ liệu học sinh trong lớp...</p>
        <p className="text-[10px] text-slate-400">Vui lòng kiểm tra lại trạng thái kết nối cơ sở dữ liệu Supabase.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* LOCAL NAV TAB */}
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200/80 shadow-sm max-w-lg">
        <button
          onClick={() => setActiveTab('homework')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${
            activeTab === 'homework' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Edit3 className="w-4 h-4" />
          <span>Làm bài tập</span>
        </button>

        <button
          onClick={() => setActiveTab('seating')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${
            activeTab === 'seating' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Vị trí phòng máy</span>
        </button>

        <button
          onClick={() => setActiveTab('typing')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${
            activeTab === 'typing' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          <span>Luyện gõ phím 10 ngón</span>
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'homework' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              Góc học tập & làm bài về nhà của em
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hoàn thành các bài tập và câu hỏi trắc nghiệm dưới đây để rinh về nhiều sao thưởng vinh danh lên Bảng Vàng nhé!
            </p>
          </div>

          {!selectedQuiz ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {assignments.map(a => (
                <div
                  key={a.id}
                  className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 text-[9px] font-extrabold rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase tracking-wide">
                        {a.type === 'homework' ? 'BÀI TẬP VỀ NHÀ' : 'TRẮC NGHIỆM ONLINE'}
                      </span>
                      <span className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2.5 py-0.5 rounded border border-rose-100/30">
                        Hạn: {a.due}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-sm">{a.title}</h3>
                    <p className="text-[11px] text-slate-400">
                      Rèn luyện kỹ năng thực hành, tư duy logic Scratch giúp em làm quen nhanh với kỷ nguyên số.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-bold flex items-center gap-1.5 font-mono">
                      <Trophy className="w-4 h-4 text-emerald-500" /> Thang điểm: {a.maxPoints}đ
                    </span>

                    {a.done ? (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100/40 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Đã làm ({a.score || 10} điểm)
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          if (a.id === 1) {
                            setActiveTab('typing');
                            showToast('Vui lòng tham gia gõ phím nhanh rèn luyện ngay phía dưới!');
                          } else {
                            setSelectedQuiz(a);
                            setQuizAnswer('');
                          }
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-1.5 px-4 rounded-xl shadow-sm transition"
                      >
                        Bắt đầu làm bài
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-indigo-100 p-6 shadow-sm space-y-6 max-w-xl animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase">
                  Kiểm tra trắc nghiệm Online lý thuyết
                </h3>
                <button
                  onClick={() => setSelectedQuiz(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                >
                  Quay lại
                </button>
              </div>

              <div className="space-y-4">
                <span className="bg-indigo-50 text-indigo-700 font-bold text-xs px-3 py-1.5 rounded-xl border border-indigo-100 block">
                  Chủ đề kiểm tra: An toàn thông tin và kỹ năng lướt mạng chuẩn
                </span>

                <form onSubmit={handleQuizSubmit} className="space-y-5">
                  <div className="space-y-3">
                    <p className="text-xs font-extrabold text-slate-800 leading-relaxed">
                      Câu hỏi: Khi phát hiện có thông tin lạ, đường link tải game không rõ nguồn gốc, tin nhắn đe dọa hoặc nội dung bạo lực xấu trên mạng Internet, em nên làm gì đầu tiên?
                    </p>

                    <div className="space-y-2 text-xs">
                      <label className={`flex items-center gap-3 p-3 rounded-xl border transition cursor-pointer ${
                        quizAnswer === 'A' ? 'bg-indigo-50 border-indigo-500' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}>
                        <input
                          type="radio"
                          name="q"
                          value="A"
                          checked={quizAnswer === 'A'}
                          onChange={() => setQuizAnswer('A')}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>A. Tự gửi tin nhắn nói chuyện tiếp với người lạ để tìm hiểu xem là ai</span>
                      </label>

                      <label className={`flex items-center gap-3 p-3 rounded-xl border transition cursor-pointer ${
                        quizAnswer === 'B' ? 'bg-indigo-50 border-indigo-500' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}>
                        <input
                          type="radio"
                          name="q"
                          value="B"
                          checked={quizAnswer === 'B'}
                          onChange={() => setQuizAnswer('B')}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>B. Giữ im lặng tuyệt đối và lén lút tải về xem thử</span>
                      </label>

                      <label className={`flex items-center gap-3 p-3 rounded-xl border transition cursor-pointer ${
                        quizAnswer === 'C' ? 'bg-indigo-50 border-indigo-500 font-bold' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}>
                        <input
                          type="radio"
                          name="q"
                          value="C"
                          checked={quizAnswer === 'C'}
                          onChange={() => setQuizAnswer('C')}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>C. Khóa màn hình và báo ngay lập tức cho Thầy Cô giáo hoặc Bố Mẹ để nhận hỗ trợ</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t">
                    <button
                      type="button"
                      onClick={() => setSelectedQuiz(null)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      Hủy làm
                    </button>
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-5 rounded-xl shadow-md cursor-pointer"
                    >
                      Nộp bài kiểm tra
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'seating' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <MapPin className="w-5 h-5 text-indigo-600" />
              Sơ đồ gán chỗ ngồi thực tế lớp {student.classId === 1 ? '4A' : '5B'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hãy ngồi đúng vị trí máy tính quy định của em dưới đây. Tuyệt đối nghe hướng dẫn của thầy bộ môn.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border">
            {studentsList
              .filter(s => s.classId === student.classId)
              .map(s => {
                const isMe = s.id === student.id;

                return (
                  <div
                    key={s.id}
                    className={`p-3 rounded-2xl border text-center flex flex-col justify-center items-center gap-1 transition ${
                      isMe
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg ring-3 ring-indigo-600/20 scale-105'
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    <span
                      className={`text-[9px] font-bold uppercase font-mono ${
                        isMe ? 'text-indigo-200' : 'text-slate-400'
                      }`}
                    >
                      {s.seat}
                    </span>
                    <span className="text-[11px] font-extrabold truncate w-full">
                      {isMe ? 'EM NGỒI ĐÂY' : s.name}
                    </span>
                    {isMe && <span className="text-[8px] bg-white/20 text-white font-bold px-1.5 py-0.2 rounded">Lê Minh Quân</span>}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {activeTab === 'typing' && (
        <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-6 shadow-xl space-y-4 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10">
            <Gamepad2 className="w-32 h-32 text-indigo-400" />
          </div>

          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 relative z-10">
              <span className="bg-amber-500 text-slate-900 p-2 rounded-xl text-lg">⌨️</span>
              <div>
                <h3 className="font-extrabold text-sm">Trò chơi rèn luyện gõ máy siêu nhanh</h3>
                <p className="text-[10px] text-slate-400">Gõ từ nhanh nhất để lấy sao vàng thi đua cho bảng vàng!</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5">
                Thời gian: <strong className="text-amber-400 text-sm">{timeLeft}s</strong>
              </span>
              <span className="flex items-center gap-1.5">
                Điểm: <strong className="text-emerald-400 text-sm">{gameScore}</strong>
              </span>
            </div>
          </div>

          <div className="bg-black/30 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4 relative z-10">
            {gameState === 'idle' && (
              <div className="space-y-3 py-4">
                <p className="text-xs text-slate-400 font-semibold">Tăng tốc độ gõ phím nhanh 10 ngón cùng học sinh tiểu học</p>
                <button
                  onClick={startTypingGame}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-lg mx-auto"
                >
                  <Play className="w-4 h-4 fill-slate-950" /> Bắt đầu luyện tập
                </button>
              </div>
            )}

            {gameState === 'running' && (
              <div className="space-y-4 w-full max-w-sm">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Từ cần gõ:</p>
                <h2 className="text-3xl font-black text-amber-300 font-mono tracking-wider animate-pulse">{word}</h2>
                <input
                  type="text"
                  value={inputValue}
                  onChange={handleKeyPress}
                  placeholder="Gõ từ viết hoa tương ứng..."
                  className="w-full text-center border-2 border-white/20 bg-white/10 text-white text-md font-mono font-bold uppercase rounded-xl py-2 px-3 outline-none focus:border-indigo-500 placeholder-white/30"
                  autoFocus
                />
              </div>
            )}

            {gameState === 'finished' && (
              <div className="space-y-3 py-3">
                <h4 className="text-emerald-400 font-bold text-sm">Chúc mừng em đã hoàn thành rèn luyện!</h4>
                <p className="text-xs text-slate-300">
                  Tổng điểm gõ phím của em: <strong className="text-white text-sm font-mono">{gameScore}đ</strong>
                </p>
                <p className="text-[10px] text-slate-400 font-semibold">
                  Tương ứng em được thưởng rèn tập: <strong className="text-white font-mono">{Math.max(1, Math.floor(gameScore / 20))} Sao</strong>
                </p>
                <button
                  onClick={startTypingGame}
                  className="bg-white/10 hover:bg-white/20 text-white font-bold p-2.5 rounded-xl text-xs flex items-center gap-1 mx-auto"
                >
                  <RotateCcw className="w-4 h-4" /> Luyện tập tiếp
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
