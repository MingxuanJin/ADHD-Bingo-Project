/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  RotateCcw, 
  Shuffle, 
  Edit3, 
  Check, 
  X, 
  Trophy,
  Calendar,
  Settings,
  Volume2,
  Palette,
  Music,
  Zap,
  Heart,
  Droplets,
  Star,
  Flame,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_TASKS = [
  "Do Dishes", "Read a Book", "Stretch", "Drink Water", "Clean Desk",
  "Meditate", "Take a Walk", "Journaling", "Water Plants", "Take out Trash",
  "Make Bed", "Listen to Music", "Eat Fruit", "Deep Breath", "Mute Alerts",
  "Stand Up", "Clear Emails", "Make a Plan", "Reward Self", "Practice Instrument",
  "Learn a Word", "Text a Friend", "Tidy Closet", "10m Exercise", "Sleep Well"
];

const MEME_QUOTES = [
  "It's over 9000! (Your productivity, that is)",
  "This isn't even your final form! Keep going!",
  "You've unlocked Ultra Instinct for this task!",
  "I believe in the heart of the cards... and your focus!",
  "You've activated my TRAP CARD: Pure Productivity!",
  "Exodia, OBLITERATE those chores!",
  "Super Saiyan mode: ON!",
  "A true duelist never gives up on their tasks!",
  "Your power level is rising with every square!",
  "I summon Blue-Eyes White Focus!",
  "Draw! Monster Card! (Actually, it's just a finished task)",
  "Kamehameha! Blast through that to-do list!",
  "Fusion Ha! You and focus have become one!",
  "You've sent procrastination to the Shadow Realm!"
];

const STORAGE_KEY = 'adhd-bingo-state-v3';

const STREAK_MESSAGES = [
  { min: 0, max: 0, message: "Start your journey today! One square at a time." },
  { min: 1, max: 1, message: "First day! You're doing great, keep that momentum!" },
  { min: 2, max: 3, message: "On a roll! Your brain is loving this rhythm." },
  { min: 4, max: 6, message: "Incredible! You're building a powerful habit." },
  { min: 7, max: 13, message: "A full week! You're mastering your focus." },
  { min: 14, max: 29, message: "Two weeks! This is becoming second nature to you." },
  { min: 30, max: Infinity, message: "Legendary! You've officially conquered procrastination." },
];

type Theme = {
  id: string;
  name: string;
  primary: string;
  bg: string;
  border: string;
  shadow: string;
  accent: string;
};

const THEMES: Theme[] = [
  { id: 'emerald', name: 'Emerald', primary: 'bg-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200', shadow: 'shadow-emerald-200', accent: 'text-emerald-600' },
  { id: 'ocean', name: 'Ocean', primary: 'bg-blue-500', bg: 'bg-blue-50', border: 'border-blue-200', shadow: 'shadow-blue-200', accent: 'text-blue-600' },
  { id: 'sunset', name: 'Sunset', primary: 'bg-orange-500', bg: 'bg-orange-50', border: 'border-orange-200', shadow: 'shadow-orange-200', accent: 'text-orange-600' },
  { id: 'lavender', name: 'Lavender', primary: 'bg-purple-500', bg: 'bg-purple-50', border: 'border-purple-200', shadow: 'shadow-purple-200', accent: 'text-purple-600' },
  { id: 'sakura', name: 'Sakura', primary: 'bg-pink-500', bg: 'bg-pink-50', border: 'border-pink-200', shadow: 'shadow-pink-200', accent: 'text-pink-600' },
];

const SOUND_TYPES = [
  { id: 'pop', name: 'Pop' },
  { id: 'ding', name: 'Ding' },
  { id: 'click', name: 'Click' },
];

export default function App() {
  const [tasks, setTasks] = useState<string[]>(DEFAULT_TASKS);
  const [dailyCompleted, setDailyCompleted] = useState<Record<string, boolean[]>>({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isEditing, setIsEditing] = useState(false);
  const [showBingoModal, setShowBingoModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lastBingoCount, setLastBingoCount] = useState(0);
  const [memeToast, setMemeToast] = useState<string | null>(null);
  const [activeEffects, setActiveEffects] = useState<{ id: number; type: string; x: number; y: number }[]>([]);
  const [bingoHistory, setBingoHistory] = useState<string[]>([]); // Array of ISO dates
  const [showCalendar, setShowCalendar] = useState(false);
  
  // Settings state
  const [currentThemeId, setCurrentThemeId] = useState('emerald');
  const [currentSoundId, setCurrentSoundId] = useState('pop');
  const [volume, setVolume] = useState(0.5);

  const currentTheme = THEMES.find(t => t.id === currentThemeId) || THEMES[0];

  const completed = useMemo(() => {
    return dailyCompleted[selectedDate] || new Array(25).fill(false);
  }, [dailyCompleted, selectedDate]);

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  // Synthesize sound using Web Audio API
  const playSynthesizedSound = (type: string, customVolume?: number) => {
    const vol = customVolume !== undefined ? customVolume : volume;
    if (vol <= 0) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;
      
      if (type === 'pop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'ding') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.5);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      } else if (type === 'click') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, now);
        gain.gain.setValueAtTime(vol * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      }
    } catch (e) {
      console.warn("Audio synthesis failed", e);
    }
  };

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.tasks?.length === 25) setTasks(data.tasks);
        
        // Migration: if old 'completed' exists, move it to today's dailyCompleted
        const todayStr = new Date().toISOString().split('T')[0];
        let initialDaily = data.dailyCompleted || {};
        if (data.completed && !initialDaily[todayStr]) {
          initialDaily[todayStr] = data.completed;
        }
        setDailyCompleted(initialDaily);

        if (data.themeId) setCurrentThemeId(data.themeId);
        if (data.soundId) setCurrentSoundId(data.soundId);
        if (data.volume !== undefined) setVolume(data.volume);
        if (data.bingoHistory) setBingoHistory(data.bingoHistory);
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 
      tasks, 
      dailyCompleted, 
      themeId: currentThemeId, 
      soundId: currentSoundId,
      volume,
      bingoHistory
    }));
  }, [tasks, dailyCompleted, currentThemeId, currentSoundId, volume, bingoHistory]);

  const bingoProgress = useMemo(() => {
    const lines = [
      // Rows
      [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
      // Cols
      [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22], [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
      // Diagonals
      [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]
    ];
    
    let maxCount = 0;
    lines.forEach(line => {
      const count = line.filter(idx => completed[idx]).length;
      if (count > maxCount) maxCount = count;
    });
    
    return Math.round((maxCount / 5) * 100);
  }, [completed]);

  const taskProgress = useMemo(() => {
    const count = completed.filter(Boolean).length;
    return Math.round((count / 25) * 100);
  }, [completed]);

  const streak = useMemo(() => {
    if (bingoHistory.length === 0) return 0;
    
    const sortedDates = [...new Set(bingoHistory)].sort().reverse();
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    let currentStreak = 0;
    let checkDate = sortedDates[0] === today ? today : sortedDates[0] === yesterday ? yesterday : null;
    
    if (!checkDate) return 0;
    
    for (let i = 0; i < sortedDates.length; i++) {
      const d = new Date(checkDate);
      const expectedDate = d.toISOString().split('T')[0];
      
      if (sortedDates[i] === expectedDate) {
        currentStreak++;
        d.setDate(d.getDate() - 1);
        checkDate = d.toISOString().split('T')[0];
      } else {
        break;
      }
    }
    return currentStreak;
  }, [bingoHistory]);

  const streakMessage = useMemo(() => {
    return STREAK_MESSAGES.find(m => streak >= m.min && streak <= m.max)?.message || STREAK_MESSAGES[0].message;
  }, [streak]);

  const checkBingo = (currentCompleted: boolean[]) => {
    let bingos = 0;
    for (let i = 0; i < 5; i++) {
      if (currentCompleted.slice(i * 5, i * 5 + 5).every(Boolean)) bingos++;
    }
    for (let i = 0; i < 5; i++) {
      if ([0, 1, 2, 3, 4].every(j => currentCompleted[i + j * 5])) bingos++;
    }
    if ([0, 6, 12, 18, 24].every(i => currentCompleted[i])) bingos++;
    if ([4, 8, 12, 16, 20].every(i => currentCompleted[i])) bingos++;
    return bingos;
  };

  const showRandomMeme = () => {
    const quote = MEME_QUOTES[Math.floor(Math.random() * MEME_QUOTES.length)];
    setMemeToast(quote);
    setTimeout(() => setMemeToast(null), 3000);
  };

  const triggerRandomConfetti = () => {
    // Define custom shapes
    const heart = confetti.shapeFromPath({ path: 'M0 10 C0 6, 3 2, 10 2 C15 2, 20 6, 20 10 C20 18, 10 25, 10 25 C10 25, 0 18, 0 10' });
    const lightning = confetti.shapeFromPath({ path: 'M10 0 L0 15 L7 15 L2 30 L15 10 L8 10 Z' });
    const star = confetti.shapeFromPath({ path: 'M10 0 L13 7 L20 7 L15 12 L17 20 L10 15 L3 20 L5 12 L0 7 L7 7 Z' });
    const drop = confetti.shapeFromPath({ path: 'M10 0 C10 0, 0 15, 0 20 C0 25, 5 30, 10 30 C15 30, 20 25, 20 20 C20 15, 10 0, 10 0' });

    const allShapes = [heart, lightning, star, drop, 'circle', 'square'];
    // Pick 2-3 random shapes for this burst
    const selectedShapes = [...allShapes].sort(() => Math.random() - 0.5).slice(0, 3) as confetti.Shape[];

    const effects = [
      // Standard burst
      () => confetti({
        particleCount: 40 + Math.random() * 40,
        spread: 50 + Math.random() * 50,
        origin: { y: 0.6 },
        colors: [currentTheme.primary.replace('bg-', '#')],
        shapes: selectedShapes
      }),
      // Side cannons
      () => {
        const count = 30;
        const defaults = { origin: { y: 0.7 }, colors: [currentTheme.primary.replace('bg-', '#')], shapes: selectedShapes };
        confetti({ ...defaults, particleCount: count, angle: 60, spread: 55, origin: { x: 0 } });
        confetti({ ...defaults, particleCount: count, angle: 120, spread: 55, origin: { x: 1 } });
      },
      // Fireworks
      () => {
        const duration = 2 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0, colors: [currentTheme.primary.replace('bg-', '#')], shapes: selectedShapes };

        const interval: any = setInterval(function() {
          const timeLeft = animationEnd - Date.now();
          if (timeLeft <= 0) return clearInterval(interval);
          const particleCount = 50 * (timeLeft / duration);
          confetti({ ...defaults, particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } });
        }, 250);
      },
      // Stars/Shapes
      () => confetti({
        particleCount: 60,
        spread: 100,
        gravity: 0.5,
        scalar: 1.2,
        drift: Math.random() > 0.5 ? 2 : -2,
        origin: { y: 0.6 },
        colors: ['#FFD700', currentTheme.primary.replace('bg-', '#')],
        shapes: selectedShapes
      })
    ];

    const randomEffect = effects[Math.floor(Math.random() * effects.length)];
    randomEffect();
  };

  const triggerFloatingEffect = (e: React.MouseEvent) => {
    const types = ['heart', 'lightning', 'drop', 'star'];
    const type = types[Math.floor(Math.random() * types.length)];
    const id = Date.now();
    
    // Get click position
    const x = e.clientX;
    const y = e.clientY;

    setActiveEffects(prev => [...prev, { id, type, x, y }]);
    setTimeout(() => {
      setActiveEffects(prev => prev.filter(effect => effect.id !== id));
    }, 1500);
  };

  const handleToggle = (index: number, e: React.MouseEvent) => {
    if (isEditing) return;
    
    const newCompleted = [...completed];
    newCompleted[index] = !newCompleted[index];
    
    setDailyCompleted(prev => ({
      ...prev,
      [selectedDate]: newCompleted
    }));

    if (newCompleted[index]) {
      playSynthesizedSound(currentSoundId);
      showRandomMeme();
      triggerRandomConfetti();
      triggerFloatingEffect(e);

      const newBingoCount = checkBingo(newCompleted);
      if (newBingoCount > lastBingoCount) {
        setShowBingoModal(true);
        
        // Record bingo history
        if (!bingoHistory.includes(selectedDate)) {
          setBingoHistory(prev => [...prev, selectedDate]);
        }

        confetti({
          particleCount: 200,
          spread: 160,
          origin: { y: 0.5 },
          colors: ['#FFD700', '#FFA500', '#FF4500', '#FFFFFF']
        });
      }
      setLastBingoCount(newBingoCount);
    } else {
      setLastBingoCount(checkBingo(newCompleted));
    }
  };

  const handleShuffle = () => {
    const shuffled = [...tasks].sort(() => Math.random() - 0.5);
    setTasks(shuffled);
    setDailyCompleted(prev => ({
      ...prev,
      [selectedDate]: new Array(25).fill(false)
    }));
    setLastBingoCount(0);
  };

  const handleClear = () => {
    if (confirm("Are you sure you want to clear all progress for this day?")) {
      setDailyCompleted(prev => ({
        ...prev,
        [selectedDate]: new Array(25).fill(false)
      }));
      setLastBingoCount(0);
    }
  };

  const handleEditTask = (index: number, value: string) => {
    const newTasks = [...tasks];
    newTasks[index] = value;
    setTasks(newTasks);
  };

  const displayDate = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className={`min-h-screen ${currentTheme.bg.replace('50', '25')} text-[#1A1A1A] font-sans selection:bg-opacity-30 selection:bg-current p-4 md:p-8 flex flex-col items-center transition-colors duration-500`}>
      {/* History Banner */}
      {!isToday && (
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-md mb-6 bg-amber-100 border border-amber-200 rounded-2xl p-3 flex items-center justify-between shadow-sm"
        >
          <div className="flex items-center gap-2 text-amber-800 text-xs font-bold uppercase tracking-wider">
            <RotateCcw size={14} />
            Viewing History
          </div>
          <button 
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className="px-3 py-1 bg-amber-800 text-white text-[10px] font-bold rounded-full hover:bg-amber-900 transition-colors"
          >
            Back to Today
          </button>
        </motion.div>
      )}

      {/* Header */}
      <header className="w-full max-w-md mb-8 flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-3xl font-bold tracking-tight">ADHD Bingo</h1>
            <button 
              onClick={() => setShowSettings(true)}
              className="p-1.5 hover:bg-black/5 rounded-full transition-colors"
            >
              <Settings size={20} className="text-gray-400" />
            </button>
          </div>
          <div className="flex items-center text-sm text-gray-500 gap-1.5">
            <Calendar size={14} />
            <span>{displayDate}</span>
          </div>
          <div className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${currentTheme.accent}`}>
            Tasks: {completed.filter(Boolean).length}/25 ({taskProgress}%)
          </div>
        </div>

        {/* Streak Badge */}
        <button 
          onClick={() => setShowCalendar(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${streak > 0 ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-400'} transition-all hover:scale-105 mr-6`}
        >
          <Flame size={16} fill={streak > 0 ? "currentColor" : "none"} />
          <span className="text-sm font-bold">{streak}</span>
        </button>
        
        {/* Circular Progress */}
        <div className="relative w-16 h-16 shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-200" />
            <circle
              cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent"
              strokeDasharray={175.9}
              strokeDashoffset={175.9 - (175.9 * bingoProgress) / 100}
              strokeLinecap="round"
              className={`${currentTheme.accent.replace('text-', 'text-')} transition-all duration-500 ease-out`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
            {bingoProgress}%
          </div>
        </div>
      </header>

      {/* Meme Toast */}
      <div className="h-12 mb-4 w-full max-w-md flex items-center justify-center">
        <AnimatePresence mode="wait">
          {memeToast && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border ${currentTheme.border} text-xs font-bold ${currentTheme.accent}`}
            >
              <Zap size={14} />
              {memeToast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bingo Grid */}
      <main className="w-full max-w-md aspect-square mb-8">
        <div className="grid grid-cols-5 gap-2 h-full">
          {tasks.map((task, idx) => (
            <motion.button
              key={idx}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => handleToggle(idx, e)}
              className={`
                relative flex items-center justify-center p-2 text-[10px] md:text-xs font-medium rounded-xl border-2 transition-all duration-300
                ${completed[idx] 
                  ? `${currentTheme.primary} border-transparent text-white shadow-lg ${currentTheme.shadow}` 
                  : 'bg-white border-gray-100 text-gray-600 hover:border-gray-300'}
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
                <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute top-1 right-1">
                  <Check size={10} />
                </motion.div>
              )}
            </motion.button>
          ))}
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="w-full max-w-md grid grid-cols-3 gap-3">
        <button onClick={handleShuffle} className="flex flex-col items-center justify-center gap-2 p-4 bg-white rounded-2xl border border-gray-100 hover:border-gray-300 transition-colors group">
          <Shuffle size={20} className="text-gray-400 group-hover:text-gray-600 transition-colors" />
          <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 group-hover:text-gray-600">Shuffle</span>
        </button>
        
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all group ${
            isEditing ? `${currentTheme.bg} ${currentTheme.border}` : 'bg-white border-gray-100 hover:border-gray-300'
          }`}
        >
          {isEditing ? (
            <Check size={20} className={currentTheme.accent} />
          ) : (
            <Edit3 size={20} className="text-gray-400 group-hover:text-gray-600 transition-colors" />
          )}
          <span className={`text-[10px] uppercase tracking-wider font-bold ${
            isEditing ? currentTheme.accent : 'text-gray-400 group-hover:text-gray-600'
          }`}>
            {isEditing ? 'Done' : 'Edit Tasks'}
          </span>
        </button>

        <button onClick={handleClear} className="flex flex-col items-center justify-center gap-2 p-4 bg-white rounded-2xl border border-gray-100 hover:border-red-200 transition-colors group">
          <RotateCcw size={20} className="text-gray-400 group-hover:text-red-500 transition-colors" />
          <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 group-hover:text-gray-600">Clear</span>
        </button>
      </footer>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Settings size={20} />
                  Settings
                </h2>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>

              {/* Theme Selection */}
              <div className="mb-6">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 block flex items-center gap-2">
                  <Palette size={14} /> Theme Color
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {THEMES.map(theme => (
                    <button
                      key={theme.id}
                      onClick={() => setCurrentThemeId(theme.id)}
                      className={`h-10 rounded-xl border-2 transition-all ${
                        currentThemeId === theme.id ? `${theme.border} scale-110` : 'border-transparent'
                      } ${theme.primary}`}
                      title={theme.name}
                    />
                  ))}
                </div>
              </div>

              {/* Sound Selection */}
              <div className="mb-6">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 block flex items-center gap-2">
                  <Volume2 size={14} /> Click Sound
                </label>
                <div className="flex flex-wrap gap-2">
                  {SOUND_TYPES.map(sound => (
                    <button
                      key={sound.id}
                      onClick={() => {
                        setCurrentSoundId(sound.id);
                        playSynthesizedSound(sound.id);
                      }}
                      className={`px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all ${
                        currentSoundId === sound.id 
                          ? `${currentTheme.border} ${currentTheme.bg} ${currentTheme.accent}` 
                          : 'border-gray-100 text-gray-500'
                      }`}
                    >
                      {sound.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Volume Slider */}
              <div className="mb-8">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 block flex items-center gap-2">
                  <Music size={14} /> Volume
                </label>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.1" 
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className={`w-full h-2 rounded-lg appearance-none cursor-pointer ${currentTheme.bg.replace('50', '200')}`}
                />
              </div>

              <button
                onClick={() => setShowSettings(false)}
                className={`w-full py-4 ${currentTheme.primary} text-white font-bold rounded-2xl shadow-lg ${currentTheme.shadow} hover:opacity-90 transition-opacity`}
              >
                Save and Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
              <div className={`w-20 h-20 ${currentTheme.bg} rounded-full flex items-center justify-center mx-auto mb-6`}>
                <Trophy size={40} className={currentTheme.accent} />
              </div>
              <h2 className="text-2xl font-bold mb-2">BINGO!</h2>
              <p className="text-gray-600 mb-8 leading-relaxed italic">
                "{MEME_QUOTES[Math.floor(Math.random() * MEME_QUOTES.length)]}"
              </p>
              <button
                onClick={() => setShowBingoModal(false)}
                className={`w-full py-4 ${currentTheme.primary} text-white font-bold rounded-2xl shadow-lg ${currentTheme.shadow}`}
              >
                Keep Going
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Calendar Modal */}
      <AnimatePresence>
        {showCalendar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Calendar size={20} />
                  Bingo History
                </h2>
                <button onClick={() => setShowCalendar(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>

              {/* Streak Info */}
              <div className={`p-4 rounded-2xl ${currentTheme.bg} mb-6 text-center`}>
                <div className="flex items-center justify-center gap-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Flame size={24} className="text-orange-500" fill="currentColor" />
                      <span className="text-3xl font-black text-orange-600">{streak}</span>
                    </div>
                    <p className="text-[10px] font-bold text-orange-800 uppercase tracking-widest">Streak</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200" />
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Check size={24} className={currentTheme.accent} />
                      <span className={`text-3xl font-black ${currentTheme.accent}`}>{taskProgress}%</span>
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tasks</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-black/5">
                  <p className="text-sm text-gray-700 font-medium leading-relaxed px-2">
                    {streakMessage}
                  </p>
                </div>
              </div>

              {/* Mini Calendar */}
              <div className="mb-6">
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <div key={`${d}-${i}`} className="text-[10px] font-bold text-gray-400 text-center">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {(() => {
                    const now = new Date();
                    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                    const daysInMonth = endOfMonth.getDate();
                    const startDay = startOfMonth.getDay();
                    
                    const cells = [];
                    for (let i = 0; i < startDay; i++) cells.push(<div key={`empty-${i}`} />);
                    
                    for (let d = 1; d <= daysInMonth; d++) {
                      const dateObj = new Date(now.getFullYear(), now.getMonth(), d);
                      const dateStr = dateObj.toISOString().split('T')[0];
                      const hasBingo = bingoHistory.includes(dateStr);
                      const isSelected = dateStr === selectedDate;
                      const isTodayDate = dateStr === new Date().toISOString().split('T')[0];
                      const hasProgress = dailyCompleted[dateStr] && dailyCompleted[dateStr].some(Boolean);
                      
                      cells.push(
                        <button 
                          key={d} 
                          onClick={() => {
                            setSelectedDate(dateStr);
                            setShowCalendar(false);
                          }}
                          className={`
                            aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-all
                            ${hasBingo 
                              ? 'bg-green-100 text-green-700 border border-green-200' 
                              : hasProgress 
                                ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' 
                                : 'bg-gray-50 text-gray-400 border border-transparent'}
                            ${isSelected ? 'ring-2 ring-offset-2 ring-black' : isTodayDate ? 'ring-2 ring-offset-2 ring-gray-300' : ''}
                            hover:scale-110 active:scale-95
                          `}
                        >
                          {d}
                        </button>
                      );
                    }
                    return cells;
                  })()}
                </div>
              </div>

              <button
                onClick={() => setShowCalendar(false)}
                className={`w-full py-4 ${currentTheme.primary} text-white font-bold rounded-2xl shadow-lg ${currentTheme.shadow}`}
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <p className="mt-12 text-xs text-gray-400 text-center max-w-xs leading-relaxed">
        Tip: Don't put too much pressure on yourself. Completing even one square is a huge win. ✨
      </p>

      {/* Floating Effects Layer */}
      <div className="fixed inset-0 pointer-events-none z-[60]">
        <AnimatePresence>
          {activeEffects.map(effect => (
            <motion.div
              key={effect.id}
              initial={{ opacity: 0, scale: 0, x: effect.x - 20, y: effect.y - 20 }}
              animate={{ 
                opacity: [0, 1, 1, 0], 
                scale: [0, 1.5, 1.2, 0.8],
                y: effect.y - 150,
                x: effect.x - 20 + (Math.random() * 60 - 30)
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className={`absolute ${currentTheme.accent}`}
            >
              {effect.type === 'heart' && <Heart fill="currentColor" size={32} />}
              {effect.type === 'lightning' && <Zap fill="currentColor" size={32} />}
              {effect.type === 'drop' && <Droplets fill="currentColor" size={32} />}
              {effect.type === 'star' && <Star fill="currentColor" size={32} />}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
