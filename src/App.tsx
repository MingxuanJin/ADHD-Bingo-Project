/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { 
  RotateCcw, 
  Shuffle, 
  Edit3, 
  Check, 
  X, 
  Trophy,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_TASKS = [
  "洗碗", "看书", "拉伸", "喝水", "整理桌面",
  "冥想", "散步", "写日记", "浇花", "倒垃圾",
  "整理床铺", "听音乐", "吃水果", "深呼吸", "关掉通知",
  "站立办公", "整理邮件", "做个计划", "奖励自己", "练习乐器",
  "学习新词", "给朋友发消息", "整理衣柜", "运动10分钟", "睡个好觉"
];

const STORAGE_KEY = 'adhd-bingo-state';

export default function App() {
  const [tasks, setTasks] = useState<string[]>(DEFAULT_TASKS);
  const [completed, setCompleted] = useState<boolean[]>(new Array(25).fill(false));
  const [isEditing, setIsEditing] = useState(false);
  const [showBingoModal, setShowBingoModal] = useState(false);
  const [lastBingoCount, setLastBingoCount] = useState(0);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { tasks: savedTasks, completed: savedCompleted } = JSON.parse(saved);
        if (savedTasks?.length === 25) setTasks(savedTasks);
        if (savedCompleted?.length === 25) setCompleted(savedCompleted);
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, completed }));
  }, [tasks, completed]);

  const progress = useMemo(() => {
    const count = completed.filter(Boolean).length;
    return Math.round((count / 25) * 100);
  }, [completed]);

  const checkBingo = (currentCompleted: boolean[]) => {
    let bingos = 0;
    
    // Rows
    for (let i = 0; i < 5; i++) {
      if (currentCompleted.slice(i * 5, i * 5 + 5).every(Boolean)) bingos++;
    }
    
    // Columns
    for (let i = 0; i < 5; i++) {
      if ([0, 1, 2, 3, 4].every(j => currentCompleted[i + j * 5])) bingos++;
    }
    
    // Diagonals
    if ([0, 6, 12, 18, 24].every(i => currentCompleted[i])) bingos++;
    if ([4, 8, 12, 16, 20].every(i => currentCompleted[i])) bingos++;
    
    return bingos;
  };

  const handleToggle = (index: number) => {
    if (isEditing) return;
    
    const newCompleted = [...completed];
    newCompleted[index] = !newCompleted[index];
    setCompleted(newCompleted);

    if (newCompleted[index]) {
      // Confetti on click
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#6ee7b7']
      });

      // Check for new Bingo
      const newBingoCount = checkBingo(newCompleted);
      if (newBingoCount > lastBingoCount) {
        setShowBingoModal(true);
        confetti({
          particleCount: 150,
          spread: 100,
          origin: { y: 0.5 },
          colors: ['#10b981', '#3b82f6', '#f59e0b']
        });
      }
      setLastBingoCount(newBingoCount);
    } else {
      // Recalculate bingo count if unchecking
      setLastBingoCount(checkBingo(newCompleted));
    }
  };

  const handleShuffle = () => {
    const shuffled = [...tasks].sort(() => Math.random() - 0.5);
    setTasks(shuffled);
    setCompleted(new Array(25).fill(false));
    setLastBingoCount(0);
  };

  const handleClear = () => {
    if (confirm("确定要清空所有进度吗？")) {
      setCompleted(new Array(25).fill(false));
      setLastBingoCount(0);
    }
  };

  const handleEditTask = (index: number, value: string) => {
    const newTasks = [...tasks];
    newTasks[index] = value;
    setTasks(newTasks);
  };

  const today = new Date().toLocaleDateString('zh-CN', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-emerald-100 p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-md mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">ADHD Bingo</h1>
          <div className="flex items-center text-sm text-gray-500 gap-1.5">
            <Calendar size={14} />
            <span>{today}</span>
          </div>
        </div>
        
        {/* Circular Progress */}
        <div className="relative w-16 h-16">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              className="text-gray-200"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={175.9}
              strokeDashoffset={175.9 - (175.9 * progress) / 100}
              strokeLinecap="round"
              className="text-emerald-500 transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
            {progress}%
          </div>
        </div>
      </header>

      {/* Bingo Grid */}
      <main className="w-full max-w-md aspect-square mb-8">
        <div className="grid grid-cols-5 gap-2 h-full">
          {tasks.map((task, idx) => (
            <motion.button
              key={idx}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleToggle(idx)}
              className={`
                relative flex items-center justify-center p-2 text-[10px] md:text-xs font-medium rounded-xl border-2 transition-all duration-300
                ${completed[idx] 
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200' 
                  : 'bg-white border-gray-100 text-gray-600 hover:border-emerald-200'}
                ${isEditing ? 'cursor-text' : 'cursor-pointer'}
                aspect-square text-center leading-tight overflow-hidden
              `}
            >
              {isEditing ? (
                <textarea
                  value={task}
                  onChange={(e) => handleEditTask(idx, e.target.value)}
                  className="w-full h-full bg-transparent border-none outline-none resize-none text-center flex items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className="hyphens-auto">{task}</span>
              )}
              
              {completed[idx] && !isEditing && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute top-1 right-1"
                >
                  <Check size={10} />
                </motion.div>
              )}
            </motion.button>
          ))}
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="w-full max-w-md grid grid-cols-3 gap-3">
        <button
          onClick={handleShuffle}
          className="flex flex-col items-center justify-center gap-2 p-4 bg-white rounded-2xl border border-gray-100 hover:border-emerald-200 transition-colors group"
        >
          <Shuffle size={20} className="text-gray-400 group-hover:text-emerald-500 transition-colors" />
          <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 group-hover:text-gray-600">随机重排</span>
        </button>
        
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all group ${
            isEditing ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-gray-100 hover:border-emerald-200'
          }`}
        >
          {isEditing ? (
            <Check size={20} className="text-emerald-500" />
          ) : (
            <Edit3 size={20} className="text-gray-400 group-hover:text-emerald-500 transition-colors" />
          )}
          <span className={`text-[10px] uppercase tracking-wider font-bold ${
            isEditing ? 'text-emerald-600' : 'text-gray-400 group-hover:text-gray-600'
          }`}>
            {isEditing ? '完成编辑' : '修改任务'}
          </span>
        </button>

        <button
          onClick={handleClear}
          className="flex flex-col items-center justify-center gap-2 p-4 bg-white rounded-2xl border border-gray-100 hover:border-red-200 transition-colors group"
        >
          <RotateCcw size={20} className="text-gray-400 group-hover:text-red-500 transition-colors" />
          <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 group-hover:text-gray-600">清空进度</span>
        </button>
      </footer>

      {/* Bingo Modal */}
      <AnimatePresence>
        {showBingoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/20 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-xs w-full text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy size={40} className="text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">BINGO!</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                {Math.random() > 0.5 ? "你今天也是超棒的超人！" : "多巴胺任务达成！"}
              </p>
              <button
                onClick={() => setShowBingoModal(false)}
                className="w-full py-4 bg-emerald-500 text-white font-bold rounded-2xl hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-200"
              >
                继续努力
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tips */}
      <p className="mt-12 text-xs text-gray-400 text-center max-w-xs leading-relaxed">
        小贴士：不要给自己太大压力，完成一个小方块也是巨大的胜利。✨
      </p>
    </div>
  );
}
