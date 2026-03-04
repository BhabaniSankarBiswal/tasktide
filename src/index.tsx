import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, LogOut, Plus, Trash2, CheckCircle2, Clock, Award, Users, MessageSquare, Search, Bell, Home, Calendar, Send, X, AlertCircle, BarChart3, Download } from 'lucide-react';
import './index.css';
import MockLogin from "./MockLogin";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import OpenAIChat from "./OpenAIChat";


const AnimatedLineChart = ({ data }: { data: { day: string; completed: number }[] }) => (
  <ResponsiveContainer width="100%" height={250}>
    <LineChart data={data}>
      <XAxis dataKey="day" />
      <YAxis />
      <Tooltip />
      <Line type="monotone" dataKey="completed" stroke="#3b82f6" strokeWidth={3} animationDuration={1000} />
    </LineChart>
  </ResponsiveContainer>
);



// PulsingFire component to animate the fire emoji
const PulsingFire = () => (
  <motion.span
    animate={{ scale: [1, 1.2, 1] }}
    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
    style={{ display: 'inline-block' }}
  >
    🔥
  </motion.span>
);


const AnimatedProgressBar = ({ progress }: { progress: number }) => (
  <div className="w-full bg-gray-300 rounded-full h-4 overflow-hidden dark:bg-gray-700">
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${progress}%` }}
      transition={{ duration: 1 }}
      className="h-4 bg-gradient-to-r from-red-500 via-yellow-400 to-green-500"
    />
  </div>
);

const PomodoroTimerRing = ({ isActive, children }: { isActive: boolean; children: React.ReactNode }) => (
  <motion.div
    animate={isActive ? { 
      scale: [1, 1.08, 1], 
      boxShadow: [
        '0 0 0px 0px rgba(255, 255, 255, 0.6)', // soft white glow
        '0 0 15px 10px rgba(255, 255, 255, 0.4)',
        '0 0 0px 0px rgba(255, 255, 255, 0.6)'
      ] 
    } : {}}
    transition={isActive ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
    className="rounded-full border-4 border-white p-8 flex items-center justify-center"
  >
    {children}
  </motion.div>
);

const TaskItem = ({ title }: { title: string }) => (
  <motion.div
    whileHover={{ boxShadow: '0 0 8px rgba(59, 130, 246, 0.8)' }}
    className="flex items-center justify-between p-2 rounded border border-gray-300 dark:border-gray-700 mb-2"
  >
    <div>{title}</div>
    <motion.div
      initial={{ x: 50, opacity: 0 }}
      whileHover={{ x: 0, opacity: 1 }}
      transition={{ type: 'tween' }}
      className="flex gap-2"
    >
      <button className="text-blue-600 hover:text-blue-800">Edit</button>
      <button className="text-red-600 hover:text-red-800">Delete</button>
    </motion.div>
  </motion.div>
);


// PWA Install Prompt Component (define once here)
const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    });

    window.addEventListener('appinstalled', () => {
      setShowPrompt(false);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setShowPrompt(false);
    }
  };

  if (!showPrompt) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-6 py-4 rounded-lg shadow-lg z-50 flex items-center gap-4"
    >
      <div>
        <p className="font-semibold">📱 Install TaskTide</p>
        <p className="text-sm text-blue-100">Use as a standalone app</p>
      </div>
      <div className="flex gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleInstall}
          className="px-4 py-2 bg-white text-blue-600 rounded font-semibold hover:bg-blue-50"
        >
          Install
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowPrompt(false)}
          className="px-4 py-2 bg-blue-700 text-white rounded font-semibold hover:bg-blue-800"
        >
          Later
        </motion.button>
      </div>
    </motion.div>
  );
};


// Types
interface Task {
  id: number;
  title: string;
  priority: string;
  dueDate: string;
  completed: boolean;
  category: string;
  reminderTime?: string;
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly';  // ← ADD THIS LINE
}


interface TimetableClass {
  id: number;
  subject: string;
  time: string;
  faculty: string;
  location: string;
  day: string;
  color: string;
}

interface ChatMessage {
  id: number;
  sender: 'user' | 'guide';
  text: string;
  time: string;
  suggestions?: string[];
}

// Push Notification Service
class NotificationService {
  // Play a notification sound
  static playSound(type: 'task' | 'class' | 'pomodoro' | 'break' = 'task') {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    const sounds = {
      task: { frequency: 800, duration: 0.3 },
      class: { frequency: 1000, duration: 0.5 },
      pomodoro: { frequency: 600, duration: 0.4 },
      break: { frequency: 400, duration: 0.6 },
    };

    const sound = sounds[type];
    const now = audioContext.currentTime;
    
    // Create oscillator
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    
    osc.connect(gain);
    gain.connect(audioContext.destination);
    
    osc.frequency.value = sound.frequency;
    osc.type = 'sine';
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + sound.duration);
    
    osc.start(now);
    osc.stop(now + sound.duration);
  }

  static async requestPermission() {
    if (!('Notification' in window)) {
      alert('Your browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification('✅ Notifications Enabled!', {
          body: 'You will now receive TaskTide reminders',
          icon: '🌊',
        });
        this.playSound('task');
        return true;
      }
    }

    return false;
  }

  static async sendNotification(title: string, options?: NotificationOptions & { soundType?: 'task' | 'class' | 'pomodoro' | 'break' }) {
    const soundType = (options?.soundType as any) || 'task';
    
    const hasPermission = await this.requestPermission();
    if (hasPermission && Notification.permission === 'granted') {
      // Play sound
      this.playSound(soundType);
      
      // Show notification
      return new Notification(title, {
        icon: '🌊',
        badge: '🌊',
        ...options,
      });
    } else {
      console.warn('Notification permission not granted');
    }
  }

  static async sendTaskReminder(task: Task) {
    await this.sendNotification(`📋 Task Reminder: ${task.title}`, {
      body: `Priority: ${task.priority} | Due: ${task.dueDate}`,
      tag: `task-${task.id}`,
      requireInteraction: task.priority === 'High',
      soundType: 'task',
    });
  }

  static async sendClassReminder(subject: string, time: string, location: string) {
    await this.sendNotification(`📚 Class Starting Soon!`, {
      body: `${subject}\n⏰ ${time}\n📍 ${location}`,
      tag: `class-${subject}-${Date.now()}`,
      requireInteraction: true,
      icon: '📚',
      soundType: 'class',
    });
  }

  static async sendPomodoroNotification(type: 'start' | 'break' | 'complete') {
    const messages = {
      start: { title: '🍅 Pomodoro Started', body: 'Focus time! 25 minutes of productive work ahead.' },
      break: { title: '☕ Break Time', body: 'You earned a 5-minute break. Take a rest!' },
      complete: { title: '🎉 Pomodoro Complete', body: 'Great work! Start another session or take a longer break.' },
    };

    const msg = messages[type];
    const soundMap = { start: 'pomodoro' as const, break: 'break' as const, complete: 'pomodoro' as const };
    
    await this.sendNotification(msg.title, { 
      body: msg.body, 
      tag: `pomodoro-${type}`,
      requireInteraction: true,
      soundType: soundMap[type],
    });
  }

  static async sendMotivation() {
    const motivations = [
      { title: '💪 You Got This!', body: 'Keep pushing! Productivity is a journey, not a destination.' },
      { title: '🌟 Great Work!', body: 'You\'ve completed several tasks today. Stay focused!' },
      { title: '🔥 On Fire!', body: 'Your productivity streak is growing. Keep it up!' },
      { title: '⭐ Amazing!', body: 'You\'re making great progress. Don\'t stop now!' },
    ];

    const msg = motivations[Math.floor(Math.random() * motivations.length)];
    await this.sendNotification(msg.title, { 
      body: msg.body, 
      tag: 'motivation',
      soundType: 'task',
    });
  }
}

// Voice Input Component - FIXED
const VoiceInput = ({ onTaskCreated }: { onTaskCreated: (task: string) => void }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = React.useRef<any>(null);
  const transcriptRef = React.useRef<string>('');

  useEffect(() => {
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    const recognition = recognitionRef.current;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      transcriptRef.current = '';
      setTranscript('');
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';

      // Rebuild from scratch each time
      transcriptRef.current = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptSegment = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          transcriptRef.current += transcriptSegment + ' ';
        } else {
          interimTranscript += transcriptSegment;
        }
      }

      // Update UI
      const displayText = transcriptRef.current.trim();
      if (interimTranscript) {
        setTranscript(`${displayText} ${interimTranscript}`);
      } else {
        setTranscript(displayText);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      // Clean up the transcript
      setTranscript(transcriptRef.current.trim());
    };

    return () => {
      recognition.abort();
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current) {
      transcriptRef.current = '';
      setTranscript('');
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const handleSubmit = () => {
    const cleanTranscript = transcript.trim();

    if (cleanTranscript) {
      onTaskCreated(cleanTranscript);
      transcriptRef.current = '';
      setTranscript('');
      NotificationService.sendNotification('✅ Task Created by Voice', {
        body: `Task: "${cleanTranscript}"`,
        soundType: 'task',
      });
    }
  };

  if (!isSupported) {
    return (
      <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-lg text-sm">
        🎤 Voice input not supported in your browser. Try Chrome, Edge, or Safari!
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4 border-2 border-blue-300 dark:border-blue-600"
    >
      <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">🎤 Voice Input</p>

      <div className="space-y-3">
        {/* Transcript Display */}
        {transcript && (
          <div className="p-3 bg-white dark:bg-slate-800 rounded-lg border border-gray-300 dark:border-slate-600">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <span className="font-semibold">Heard:</span> {transcript}
            </p>
          </div>
        )}

        {/* Voice Button */}
        <div className="flex gap-2 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={isListening ? stopListening : startListening}
            className={`flex-1 min-w-[120px] py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
              isListening
                ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            <motion.div
              animate={isListening ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.6, repeat: Infinity }}
            >
              🎤
            </motion.div>
            {isListening ? 'Listening...' : 'Start Recording'}
          </motion.button>

          {transcript && (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSubmit}
                className="px-4 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600"
              >
                ✅ Add
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setTranscript('');
                  transcriptRef.current = '';
                }}
                className="px-4 py-3 bg-gray-400 text-white rounded-lg font-semibold hover:bg-gray-500"
              >
                ❌ Clear
              </motion.button>
            </>
          )}
        </div>

        {/* Instructions */}
        <p className="text-xs text-gray-600 dark:text-gray-400">
          💡 Say: "Add buy groceries", "Create study task", "Schedule meeting"
        </p>
      </div>
    </motion.div>
  );
};


// AI Guide Chatbot
const AIGuideChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, sender: 'guide', text: '👋 Hi! I\'m Guide, your AI productivity assistant. How can I help you today?', time: '12:00 PM', suggestions: ['Create a task', 'Plan my day', 'Help with timetable'] },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const generateResponse = (userMessage: string) => {
    const lowerMsg = userMessage.toLowerCase();

    if (lowerMsg.includes('task') || lowerMsg.includes('create') || lowerMsg.includes('add')) {
      return {
        text: '✅ I can help you create a task! Just go to the Tasks tab and describe what you need to do. I can suggest:\n\n📝 "Study Math for 2 hours"\n🛒 "Buy groceries at 5 PM"\n📞 "Call Sarah tomorrow at 3 PM"\n\nWhat would you like to add?',
        suggestions: ['Quick task', 'Recurring task', 'With reminder']
      };
    }

    if (lowerMsg.includes('timetable') || lowerMsg.includes('class') || lowerMsg.includes('schedule')) {
      return {
        text: '📚 Let\'s organize your timetable! I can help you:\n\n✏️ Add classes with subjects, times, and faculty\n🎨 Color-code by subject\n📅 See your full week at a glance\n\nGo to the Timetable tab to get started. Want suggestions for study slots?',
        suggestions: ['Add class', 'View my week', 'Study plan']
      };
    }

    if (lowerMsg.includes('notification') || lowerMsg.includes('reminder')) {
      return {
        text: '🔔 I can send you notifications for:\n\n📋 Task reminders before due dates\n📚 Class reminders 10 minutes before\n🍅 Pomodoro start/break notifications\n💬 Daily motivation messages\n\nEnable notifications in your browser to get started!',
        suggestions: ['Enable notifications', 'Set reminders', 'Motivation mode']
      };
    }

    if (lowerMsg.includes('pomodoro') || lowerMsg.includes('focus') || lowerMsg.includes('timer')) {
      return {
        text: '🍅 Pomodoro is perfect for focused work! Here\'s how it works:\n\n⏱️ 25 minutes of focused work\n☕ 5-minute break\n🔄 Repeat 4 times\n🏆 Long break (15-30 min)\n\nGo to Pomodoro tab to start your first session!',
        suggestions: ['Start Pomodoro', 'Adjust timer', 'More tips']
      };
    }

    return {
      text: '🤔 I\'m here to help! I can assist with:\n\n📋 Tasks & reminders\n📚 Timetable planning\n🍅 Pomodoro timer\n🔔 Notifications\n📊 Productivity tips\n\nWhat would you like help with?',
      suggestions: ['Tasks', 'Timetable', 'Pomodoro', 'Notifications']
    };
  };

  const handleSendMessage = () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now(),
      sender: 'user',
      text: input,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateResponse(input);
      const aiMsg: ChatMessage = {
        id: Date.now() + 1,
        sender: 'guide',
        text: response.text,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        suggestions: response.suggestions
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickSuggestion = (suggestion: string) => {
    setInput(suggestion);
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {!isOpen && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsOpen(true)}
              className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg flex items-center justify-center text-2xl hover:shadow-2xl transition-shadow"
            >
              💬
            </motion.button>
          )}
        </AnimatePresence>

        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-0 right-0 w-96 h-[600px] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-2xl">🧭</div>
                <div>
                  <h3 className="font-bold">Guide</h3>
                  <p className="text-xs text-blue-100">AI Assistant</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X size={20} />
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-slate-900">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-xs px-4 py-3 rounded-2xl ${msg.sender === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-gray-200 dark:bg-slate-700 text-gray-900 dark:text-white rounded-bl-none'}`}>
                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-blue-100' : 'text-gray-600 dark:text-gray-400'}`}>{msg.time}</p>

                    {msg.suggestions && msg.sender === 'guide' && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {msg.suggestions.map((sugg, i) => (
                          <motion.button
                            key={i}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleQuickSuggestion(sugg)}
                            className="text-xs px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                          >
                            {sugg}
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-200 dark:bg-slate-700 text-gray-900 dark:text-white rounded-2xl rounded-bl-none px-4 py-3">
                    <div className="flex gap-1">
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity }} className="w-2 h-2 rounded-full bg-gray-500" />
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.1 }} className="w-2 h-2 rounded-full bg-gray-500" />
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 rounded-full bg-gray-500" />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="border-t border-gray-200 dark:border-slate-700 p-3 bg-white dark:bg-slate-800 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask Guide..."
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendMessage}
                className="px-3 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
              >
                <Send size={16} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};

// Notification Settings Panel
const NotificationSettings = ({ onEnable }: { onEnable: () => void }) => {
  const [isEnabled, setIsEnabled] = useState(Notification.permission === 'granted');

  const handleEnable = async () => {
    const granted = await NotificationService.requestPermission();
    setIsEnabled(granted);
    if (granted) {
      onEnable();
      NotificationService.sendNotification('🔔 Notifications Enabled!', {
        body: 'You\'ll now receive reminders for tasks, classes, and Pomodoro sessions.',
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-6 border-2 border-blue-300 dark:border-blue-700">
      <div className="flex items-start gap-4">
        <div className="text-4xl">🔔</div>
        <div className="flex-1">
          <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Enable Push Notifications</h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">Get timely reminders for:</p>
          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1 mb-4">
            <li>✅ Task reminders before deadlines</li>
            <li>✅ Class notifications 10 min before</li>
            <li>✅ Pomodoro timer alerts</li>
            <li>✅ Daily motivation messages</li>
          </ul>
          {!isEnabled && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleEnable}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
            >
              Enable Notifications
            </motion.button>
          )}
          {isEnabled && (
            <div className="px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg font-semibold">
              ✅ Notifications Enabled
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// TasksSection with Reminders
const TasksSection = ({ onSendNotification }: { onSendNotification: (task: Task) => void }) => {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: 'Design landing page', priority: 'High', dueDate: 'Today', completed: false, category: 'Design', reminderTime: '2:00 PM', recurring: 'none' },
    { id: 2, title: 'Review pull requests', priority: 'Medium', dueDate: 'Tomorrow', completed: false, category: 'Code', reminderTime: '10:00 AM', recurring: 'daily' },
    { id: 3, title: 'Update documentation', priority: 'Low', dueDate: '2 days', completed: true, category: 'Docs', recurring: 'weekly' },
  ]);
  const [newTask, setNewTask] = useState('');
  const [newRecurring, setNewRecurring] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  const [filter, setFilter] = useState('all');
  const [notificationsEnabled, setNotificationsEnabled] = useState(Notification.permission === 'granted');

  const addTask = () => {
    if (newTask.trim()) {
      setTasks([...tasks, { id: Date.now(), title: newTask, priority: 'Medium', dueDate: 'Today', completed: false, category: 'Work', recurring: newRecurring }]);
      setNewTask('');
      setNewRecurring('none');
    }
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const sendTaskReminder = async (task: Task) => {
    await NotificationService.sendTaskReminder(task);
  };

  const updateRecurring = (id: number, recurring: 'none' | 'daily' | 'weekly' | 'monthly') => {
    setTasks(tasks.map(t => t.id === id ? { ...t, recurring } : t));
  };

  const filteredTasks = filter === 'completed' ? tasks.filter(t => t.completed) : filter === 'pending' ? tasks.filter(t => !t.completed) : tasks;

  const priorityColors = { High: 'bg-red-100 text-red-700', Medium: 'bg-yellow-100 text-yellow-700', Low: 'bg-green-100 text-green-700' };
  const categoryColors = { Design: 'bg-purple-100 text-purple-700', Code: 'bg-blue-100 text-blue-700', Docs: 'bg-gray-100 text-gray-700', Work: 'bg-indigo-100 text-indigo-700' };
  const recurringEmoji = { none: '', daily: '📅', weekly: '🔄', monthly: '📆' };

  return (
    <div className="space-y-6">
      {!notificationsEnabled && (
        <NotificationSettings onEnable={() => setNotificationsEnabled(true)} />
      )}

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 text-white space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold">Task Manager</h2>
            <p className="text-blue-100 mt-2">You have {tasks.filter(t => !t.completed).length} active tasks</p>
          </div>
          <div className="text-5xl">📋</div>
        </div>
      </motion.div>


      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg space-y-4">
  {/* Voice Input */}
  <VoiceInput onTaskCreated={(voiceTask) => {
    setNewTask(voiceTask);
    setTasks([...tasks, { id: Date.now(), title: voiceTask, priority: 'Medium', dueDate: 'Today', completed: false, category: 'Work', recurring: newRecurring }]);
    setNewRecurring('none');
  }} />

  {/* Text Input */}
  <div className="flex gap-2">
    <input type="text" value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addTask()} placeholder="Add a new task..." className="flex-1 px-4 py-3 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
    
    <select value={newRecurring} onChange={(e) => setNewRecurring(e.target.value as any)} className="px-4 py-3 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
      <option value="none">No Repeat</option>
      <option value="daily">Daily</option>
      <option value="weekly">Weekly</option>
      <option value="monthly">Monthly</option>
    </select>

    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={addTask} className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 flex items-center gap-2"><Plus size={20} /> Add</motion.button>
  </div>


        <div className="flex gap-2 mb-4">
          {['all', 'pending', 'completed'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === f ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'}`}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
          ))}
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          <AnimatePresence>
            {filteredTasks.map((task, index) => (
              <motion.div key={task.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ delay: index * 0.05 }}
  whileHover={{ boxShadow: '0 0 8px rgba(59, 130, 246, 0.8)' }}
  className="p-4 bg-gray-50 dark:bg-slate-700 rounded-lg transition-all group"
>
  <div className="flex items-start gap-3">
    <motion.button whileHover={{ scale: 1.1 }} onClick={() => toggleTask(task.id)} className="mt-1"><CheckCircle2 size={24} className={task.completed ? 'text-green-500' : 'text-gray-400'} /></motion.button>
    <div className="flex-1">
      <h3 className={`font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>{task.title}</h3>
      <div className="flex gap-2 mt-2 flex-wrap">
        <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[task.priority as keyof typeof priorityColors]}`}>{task.priority}</span>
        <span className={`text-xs px-2 py-1 rounded-full ${categoryColors[task.category as keyof typeof categoryColors]}`}>{task.category}</span>
        <span className="text-xs px-2 py-1 rounded-full bg-blue-50 dark:bg-slate-600 text-blue-700 dark:text-blue-300">📅 {task.dueDate}</span>
        {task.recurring && task.recurring !== 'none' && (
          <span className="text-xs px-2 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">{recurringEmoji[task.recurring]} {task.recurring.charAt(0).toUpperCase() + task.recurring.slice(1)}</span>
        )}
      </div>
    </div>
    <motion.div initial={{ x: 50, opacity: 0 }} whileHover={{ x: 0, opacity: 1 }} transition={{ type: 'tween' }} className="flex gap-2">
      <select value={task.recurring || 'none'} onChange={(e) => updateRecurring(task.id, e.target.value as any)} className="text-xs px-2 py-1 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded cursor-pointer">
        <option value="none">No Repeat</option>
        <option value="daily">Daily</option>
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
      </select>
      <motion.button whileHover={{ scale: 1.1 }} onClick={() => sendTaskReminder(task)} className="p-1" title="Send reminder"><Bell size={18} className="text-orange-500" /></motion.button>
      <motion.button whileHover={{ scale: 1.1 }} onClick={() => deleteTask(task.id)} className="p-1"><Trash2 size={18} className="text-red-500" /></motion.button>
    </motion.div>
  </div>
</motion.div>

            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="grid grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-slate-800 rounded-lg p-4 text-center shadow-md">
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{tasks.length}</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-800 rounded-lg p-4 text-center shadow-md">
          <div className="text-3xl font-bold text-green-600 dark:text-green-400">{tasks.filter(t => t.completed).length}</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-800 rounded-lg p-4 text-center shadow-md">
          <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0}%</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Progress</p>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 border-2 border-purple-300 dark:border-purple-600">
        <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">📅 Recurring Tasks</h3>
        <p className="text-sm text-gray-700 dark:text-gray-300">Tasks set to repeat daily, weekly, or monthly will automatically appear on their scheduled days. You'll get notifications for each occurrence!</p>
      </motion.div>
    </div>
  );
};


const PomodoroSection = () => {
  const [time, setTime] = useState(1500);
  const [isActive, setIsActive] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [isBreak, setIsBreak] = useState(false);
  const [hasNotified, setHasNotified] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && time > 0) {
      interval = setInterval(() => setTime(t => t - 1), 1000);
    } else if (time === 0 && !hasNotified) {
      if (isBreak) {
        NotificationService.sendPomodoroNotification('complete');
      } else {
        NotificationService.sendPomodoroNotification('break');
      }
      setHasNotified(true);
      setIsBreak(!isBreak);
      setTime(isBreak ? 1500 : 300);
      if (!isBreak) setSessions(sessions + 1);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, time, isBreak, sessions, hasNotified]);

  const handleStart = async () => {
    setIsActive(true);
    setHasNotified(false);
    if (!isActive) {
      await NotificationService.sendPomodoroNotification('start');
    }
  };

  const minutes = Math.floor(time / 60);
  const seconds = time % 60;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`${isBreak ? 'bg-gradient-to-br from-emerald-500 to-emerald-700' : 'bg-gradient-to-br from-orange-500 to-red-600'} rounded-3xl p-16 text-white text-center space-y-8 shadow-2xl`}>
        <h2 className="text-4xl font-bold">{isBreak ? '🌴 Break Time' : '🍅 Focus Time'}</h2>
       <PomodoroTimerRing isActive={isActive}>
  <div className="text-7xl font-mono font-bold">{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</div>
</PomodoroTimerRing>

        <div className="flex gap-4 justify-center">
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => { if (!isActive) handleStart(); else setIsActive(false); }} className="px-10 py-4 bg-white text-orange-600 rounded-xl font-bold text-lg hover:bg-opacity-90 shadow-lg">{isActive ? '⏸ Pause' : '▶ Start'}</motion.button>
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => { setTime(isBreak ? 300 : 1500); setIsActive(false); }} className="px-10 py-4 bg-white bg-opacity-20 text-white rounded-xl font-bold text-lg hover:bg-opacity-30 border-2 border-white">🔄 Reset</motion.button>
        </div>
        <p className="text-lg opacity-90">Session {sessions}</p>
      </motion.div>

      <div className="grid grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 text-center shadow-lg">
          <div className="text-4xl mb-2">🎯</div>
          <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{sessions}</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Sessions</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 text-center shadow-lg">
          <div className="text-4xl mb-2">⏱️</div>
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{Math.floor((sessions * 25) / 60)}h</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Focused Time</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 text-center shadow-lg">
          <div className="text-4xl mb-2">🏆</div>
          <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{Math.floor(sessions / 4)}</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Hours</p>
        </motion.div>
      </div>
    </div>
  );
};

const GamificationSection = () => {
  const [userLevel] = useState(12);
  const [xp] = useState(2450);
  const [maxXp] = useState(3000);

  const badges = [
    { emoji: '🎯', name: 'Focus Master', earned: true },
    { emoji: '🌅', name: 'Early Riser', earned: true },
    { emoji: '🏆', name: 'Task Destroyer', earned: true },
    { emoji: '🍅', name: 'Pomodoro Hero', earned: true },
    { emoji: '💥', name: 'Streak Warrior', earned: true },
    { emoji: '⚔️', name: 'Task Master', earned: false },
    { emoji: '💪', name: 'Consistent', earned: false },
    { emoji: '⭐', name: 'Legend', earned: false },
  ];

  const levelTitles = ['Seedling', 'Sprout', 'Vine', 'Bloom', 'Blossom', 'Flourish'];
  const levelTitle = levelTitles[Math.min(Math.floor(userLevel / 2), levelTitles.length - 1)];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold">Level {userLevel}</h2>
            <p className="text-pink-100 mt-2 text-lg">🌿 {levelTitle}</p>
          </div>
          <div className="text-7xl animate-bounce">⭐</div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Experience Points</h3>
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-gray-700 dark:text-gray-300">{xp} / {maxXp}</span>
            <span className="text-yellow-600 dark:text-yellow-400 font-bold">{Math.round((xp / maxXp) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-6 overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${(xp / maxXp) * 100}%` }} transition={{ duration: 1 }} className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full" />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">{maxXp - xp} XP to next level</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Stats</h3>
          <div className="space-y-2">
            <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">🔥 Streak</span><span className="font-bold text-orange-600 dark:text-orange-400">7 days</span></div>
            <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">✅ Completed</span><span className="font-bold text-green-600 dark:text-green-400">145 tasks</span></div>
            <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">🎯 Accuracy</span><span className="font-bold text-blue-600 dark:text-blue-400">94%</span></div>
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
        <h3 className="font-bold text-lg mb-6 text-gray-900 dark:text-white">Badges ({badges.filter(b => b.earned).length}/{badges.length})</h3>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
          {badges.map((badge, i) => (
  <motion.div key={i} whileHover={{ scale: 1.2, rotate: 10 }} className={`p-3 rounded-lg text-center cursor-pointer transition-all ${badge.earned ? 'bg-gradient-to-br from-yellow-100 to-yellow-50 dark:from-yellow-900 dark:to-yellow-800' : 'bg-gray-100 dark:bg-slate-700 opacity-50'}`} title={badge.name}>
    <div className="sparkle-container text-4xl mb-2 inline-block relative">
      {badge.emoji}
      <span className="sparkle sparkle-1"></span>
      <span className="sparkle sparkle-2"></span>
      <span className="sparkle sparkle-3"></span>
    </div>
    <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{badge.name}</p>
  </motion.div>
))}

        </div>
      </motion.div>
    </div>
  );
};

const SocialSection = () => {
  const [friends] = useState([
    { name: 'Sarah', level: 15, xp: 4200, status: 'Focused' },
    { name: 'Mike', level: 12, xp: 2800, status: 'On Break' },
    { name: 'Emma', level: 10, xp: 1500, status: 'Studying' },
  ]);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold">Social Hub</h2>
            <p className="text-cyan-100 mt-2">Connect with {friends.length} friends</p>
          </div>
          <div className="text-5xl">👥</div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
        <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Friends</h3>
        <div className="space-y-3">
          {friends.map((friend, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-700 dark:to-slate-600 rounded-lg hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg">{friend.name[0]}</div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">{friend.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Level {friend.level} • {friend.status}</p>
                  </div>
                </div>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600">Challenge</motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

const TimetableSection = () => {
  const [timetable, setTimetable] = useState<TimetableClass[]>([
    { id: 1, subject: 'Mathematics', time: '09:00 - 10:30', faculty: 'Dr. Smith', location: 'Room 101', day: 'Monday', color: 'bg-blue-500' },
    { id: 2, subject: 'Physics', time: '11:00 - 12:30', faculty: 'Prof. Johnson', location: 'Lab A', day: 'Monday', color: 'bg-green-500' },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newClass, setNewClass] = useState({ subject: '', time: '', faculty: '', location: '', day: 'Monday', color: 'bg-blue-500' });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-yellow-500', 'bg-red-500'];

  const addClass = () => {
    if (newClass.subject.trim() && newClass.time.trim()) {
      setTimetable([...timetable, { id: Date.now(), ...newClass }]);
      setNewClass({ subject: '', time: '', faculty: '', location: '', day: 'Monday', color: 'bg-blue-500' });
      setShowAddForm(false);
    }
  };

  const deleteClass = (id: number) => {
    setTimetable(timetable.filter(c => c.id !== id));
  };

  const sendClassReminder = async (subject: string, time: string, location: string) => {
    await NotificationService.sendClassReminder(subject, time, location);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold">📚 College Timetable</h2>
            <p className="text-indigo-100 mt-2">Manage your weekly class schedule</p>
          </div>
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => setShowAddForm(!showAddForm)} className="px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-opacity-90 flex items-center gap-2"><Plus size={20} /> Add Class</motion.button>
        </div>
      </motion.div>

      {showAddForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-blue-300 dark:border-blue-600">
          <div className="space-y-4">
            <input type="text" placeholder="Subject name" value={newClass.subject} onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <input type="text" placeholder="Time (e.g., 09:00 - 10:30)" value={newClass.time} onChange={(e) => setNewClass({ ...newClass, time: e.target.value })} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <input type="text" placeholder="Faculty name" value={newClass.faculty} onChange={(e) => setNewClass({ ...newClass, faculty: e.target.value })} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <input type="text" placeholder="Location (e.g., Room 101)" value={newClass.location} onChange={(e) => setNewClass({ ...newClass, location: e.target.value })} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            
            <select value={newClass.day} onChange={(e) => setNewClass({ ...newClass, day: e.target.value })} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              {days.map(day => <option key={day} value={day}>{day}</option>)}
            </select>

            <div className="flex gap-2">
              {colors.map(color => (
                <button key={color} onClick={() => setNewClass({ ...newClass, color })} className={`w-8 h-8 rounded-full ${color} ${newClass.color === color ? 'ring-2 ring-white' : ''}`} />
              ))}
            </div>

            <div className="flex gap-2">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={addClass} className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600">Add</motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowAddForm(false)} className="flex-1 px-4 py-2 bg-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-400">Cancel</motion.button>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {days.map(day => (
          <motion.div key={day} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-lg">
            <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">{day}</h3>
            <div className="space-y-3">
              {timetable.filter(c => c.day === day).map((classItem) => (
                <motion.div key={classItem.id} className={`${classItem.color} text-white rounded-lg p-3 shadow-md relative group`}>
                  <h4 className="font-bold text-sm">{classItem.subject}</h4>
                  <p className="text-xs opacity-90 mt-1">⏰ {classItem.time}</p>
                  <p className="text-xs opacity-90">👤 {classItem.faculty}</p>
                  <p className="text-xs opacity-90">📍 {classItem.location}</p>
                  <div className="flex gap-1 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <motion.button whileHover={{ scale: 1.1 }} onClick={() => sendClassReminder(classItem.subject, classItem.time, classItem.location)} className="bg-white text-orange-500 rounded-full p-1" title="Send reminder"><Bell size={14} /></motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} onClick={() => deleteClass(classItem.id)} className="bg-white text-red-500 rounded-full p-1"><Trash2 size={14} /></motion.button>
                  </div>
                </motion.div>
              ))}
              {timetable.filter(c => c.day === day).length === 0 && (
                <p className="text-sm text-gray-400 italic">No classes scheduled</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const AnalyticsSection = () => {
  const [tasks] = useState<Task[]>([
    { id: 1, title: 'Design landing page', priority: 'High', dueDate: 'Today', completed: true, category: 'Design', recurring: 'none' },
    { id: 2, title: 'Review pull requests', priority: 'Medium', dueDate: 'Tomorrow', completed: true, category: 'Code', recurring: 'daily' },
    { id: 3, title: 'Update documentation', priority: 'Low', dueDate: '2 days', completed: false, category: 'Docs', recurring: 'weekly' },
    { id: 4, title: 'Meeting prep', priority: 'High', dueDate: 'Today', completed: true, category: 'Work', recurring: 'none' },
    { id: 5, title: 'Code review', priority: 'Medium', dueDate: 'Today', completed: false, category: 'Code', recurring: 'none' },
  ]);

  const [pomodoroSessions] = useState(12);
  const [focusedTime] = useState(300); // minutes
  const [streak] = useState(7); // days

  // Calculate stats
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const completionRate = Math.round((completedTasks / totalTasks) * 100);
  
  const tasksByCategory = {
    Design: tasks.filter(t => t.category === 'Design').length,
    Code: tasks.filter(t => t.category === 'Code').length,
    Docs: tasks.filter(t => t.category === 'Docs').length,
    Work: tasks.filter(t => t.category === 'Work').length,
  };

  const tasksByPriority = {
    High: tasks.filter(t => t.priority === 'High').length,
    Medium: tasks.filter(t => t.priority === 'Medium').length,
    Low: tasks.filter(t => t.priority === 'Low').length,
  };

  const completedByCategory = {
    Design: tasks.filter(t => t.category === 'Design' && t.completed).length,
    Code: tasks.filter(t => t.category === 'Code' && t.completed).length,
    Docs: tasks.filter(t => t.category === 'Docs' && t.completed).length,
    Work: tasks.filter(t => t.category === 'Work' && t.completed).length,
  };

  // Weekly data (simulated)
  const weeklyData = [
    { day: 'Mon', tasks: 4, completed: 3, focus: 45 },
    { day: 'Tue', tasks: 5, completed: 4, focus: 50 },
    { day: 'Wed', tasks: 3, completed: 3, focus: 35 },
    { day: 'Thu', tasks: 6, completed: 5, focus: 60 },
    { day: 'Fri', tasks: 4, completed: 4, focus: 55 },
    { day: 'Sat', tasks: 2, completed: 2, focus: 25 },
    { day: 'Sun', tasks: 3, completed: 2, focus: 30 },
  ];

  const avgTasksPerDay = Math.round(weeklyData.reduce((sum, day) => sum + day.tasks, 0) / 7);
  const avgCompletionPerDay = Math.round(weeklyData.reduce((sum, day) => sum + day.completed, 0) / 7);
  const avgFocusPerDay = Math.round(weeklyData.reduce((sum, day) => sum + day.focus, 0) / 7);

const chartData = weeklyData.map(day => ({ day: day.day, completed: day.completed }));

console.log(chartData);


  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold">📊 Analytics Dashboard</h2>
            <p className="text-green-100 mt-2">Your productivity insights this week</p>
          </div>
          <div className="text-5xl">📈</div>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Completion Rate</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">{completionRate}%</p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Focus Sessions</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-2">{pomodoroSessions}</p>
            </div>
            <div className="text-4xl">🍅</div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Focused Time</p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-2">{focusedTime}m</p>
            </div>
            <div className="text-4xl">⏱️</div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Current Streak</p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">{streak} days</p>
            </div>
            <div className="text-4xl">🔥</div>
          </div>
        </motion.div>
      </div>

      {/* Weekly Chart */}
     <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">📊 Weekly Productivity Overview</h3>
  <AnimatedLineChart data={chartData} />
</motion.div>


      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tasks by Category */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">📂 Tasks by Category</h3>
          <div className="space-y-3">
            {Object.entries(tasksByCategory).map(([category, count], idx) => (
              <motion.div key={category} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.1 }} className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{category}</span>
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">{count} tasks</span>
                </div>
                <div className="bg-gray-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(count / totalTasks) * 100}%` }}
                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                    className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Priority Distribution */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">🎯 Priority Distribution</h3>
          <div className="space-y-3">
            {Object.entries(tasksByPriority).map(([priority, count], idx) => {
              const colorMap = {
                High: 'from-red-400 to-red-600',
                Medium: 'from-yellow-400 to-yellow-600',
                Low: 'from-green-400 to-green-600',
              };
              return (
                <motion.div key={priority} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.1 }} className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{priority}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300">{count} tasks</span>
                  </div>
                  <div className="bg-gray-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(count / totalTasks) * 100}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                      className={`h-full bg-gradient-to-r ${colorMap[priority as keyof typeof colorMap]} rounded-full`}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Insights */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 rounded-xl p-6 border-2 border-cyan-300 dark:border-cyan-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">💡 Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Average Tasks/Day</p>
            <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">{avgTasksPerDay}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Avg Completed/Day</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{avgCompletionPerDay}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Avg Focus Time/Day</p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">{avgFocusPerDay}m</p>
          </div>
        </div>
      </motion.div>

      {/* Recommendations */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-6 border-2 border-yellow-300 dark:border-yellow-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">🎯 Recommendations</h3>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <li>✨ You're on a {streak}-day streak! Keep it going!</li>
          <li>📈 Increase your Pomodoro sessions by 20% to boost productivity</li>
          <li>📋 You have more High priority tasks - focus on those first</li>
          <li>💪 Great work! {completionRate}% completion rate is excellent!</li>
        </ul>
      </motion.div>
    </div>
  );
};

// Export/Import Service
const ExportImportService = {
  // Export all data to JSON
  exportData: (tasks: Task[], timetable: TimetableClass[]) => {
    const data = {
      tasks,
      timetable,
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasktide-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    console.log('✅ Data exported');
  },

  // Export to CSV
  exportToCSV: (tasks: Task[]) => {
    const headers = ['Title', 'Priority', 'Due Date', 'Completed', 'Category', 'Recurring'];
    const rows = tasks.map(t => [
      t.title,
      t.priority,
      t.dueDate,
      t.completed ? 'Yes' : 'No',
      t.category,
      t.recurring || 'None',
    ]);
    
    const csv = [headers, ...rows].map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasktide-tasks-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    console.log('✅ CSV exported');
  },

  // Import data from JSON
  importData: async (file: File): Promise<any> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          console.log('✅ Data imported');
          resolve(data);
        } catch (error) {
          console.error('❌ Import error:', error);
          resolve(null);
        }
      };
      reader.readAsText(file);
    });
  },
};

// Export/Import UI Component
const ExportImportSection = ({ tasks, timetable, onImport }: { tasks: Task[], timetable: TimetableClass[], onImport: (data: any) => void }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const data = await ExportImportService.importData(file);
      if (data) {
        onImport(data);
        NotificationService.sendNotification('✅ Data Imported Successfully!', {
          body: `${data.tasks?.length || 0} tasks imported`,
          soundType: 'task',
        });
      } else {
        alert('❌ Failed to import data');
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 border-2 border-purple-300 dark:border-purple-600"
    >
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">💾 Backup & Restore</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Export JSON */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => ExportImportService.exportData(tasks, timetable)}
          className="px-4 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 flex items-center justify-center gap-2"
        >
          📥 Export JSON
        </motion.button>

        {/* Export CSV */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => ExportImportService.exportToCSV(tasks)}
          className="px-4 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center gap-2"
        >
          📊 Export CSV
        </motion.button>

        {/* Import */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-3 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 flex items-center justify-center gap-2"
        >
          📤 Import JSON
        </motion.button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
        💡 Export your data regularly to keep backups. Import to restore your tasks and timetable.
      </p>
    </motion.div>
  );
};


// Main App
interface AppProps {
  user: any;
  onLogout: () => void;
  isDark: boolean;
  setIsDark: (value: boolean) => void;
}

const App: React.FC<AppProps> = ({ user, onLogout, isDark, setIsDark }) => {
  const [activeTab, setActiveTab] = useState('tasks');

const tabs = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tasks', label: 'Tasks', icon: CheckCircle2 },
  { id: 'pomodoro', label: 'Pomodoro', icon: Clock },
  { id: 'gamification', label: 'Gamification', icon: Award },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'timetable', label: 'Timetable', icon: Calendar },
  { id: 'social', label: 'Social', icon: Users },
];


  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors">
        <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                <span className="text-3xl">🌊</span> TaskTide
              </div>
            </div>

            <div className="flex items-center gap-4">
              <motion.button whileHover={{ scale: 1.1 }} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"><Bell size={20} className="text-gray-600 dark:text-gray-400" /></motion.button>

              <motion.button whileHover={{ scale: 1.1 }} onClick={() => setIsDark(!isDark)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">{isDark ? <Sun size={20} /> : <Moon size={20} className="text-gray-600" />}</motion.button>

              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 font-semibold transition-colors"><LogOut size={16} /> Logout</motion.button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex gap-2 mb-8 overflow-x-auto pb-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <motion.button key={tab.id} onClick={() => setActiveTab(tab.id)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'}`}>
                  <Icon size={18} /> {tab.label}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
   {activeTab === 'home' && (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-8 text-white shadow-lg">
        <h3 className="text-lg font-semibold mb-2">Welcome Back!</h3>
        <p className="text-blue-100 mb-4">You're on a 7-day streak. Keep it up!</p>
       <div className="text-4xl font-bold"><PulsingFire /> 7</div>
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-8 text-white shadow-lg">
        <h3 className="text-lg font-semibold mb-2">Tasks Today</h3>
        <p className="text-green-100 mb-4">3 completed out of 5</p>
        <div className="text-4xl font-bold mb-2">60%</div>
<AnimatedProgressBar progress={70} />
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl p-8 text-white shadow-lg">
        <h3 className="text-lg font-semibold mb-2">Notifications</h3>
        <p className="text-orange-100 mb-4">Stay updated</p>
        <div className="text-4xl font-bold">🔔 On</div>
      </motion.div>
    </div>
        <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 border-2 border-purple-300 dark:border-purple-600"
    >
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">💾 Backup & Restore</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Export your tasks and timetable data. Import to restore from backup.
      </p>
      
      <div className="flex flex-wrap gap-3">
        {/* Export JSON Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            const allData = {
              exportedAt: new Date().toISOString(),
              version: '1.0',
              tasks: 'Go to Tasks tab for full list',
              timetable: 'Go to Timetable tab for schedule'
            };
            const json = JSON.stringify(allData, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `tasktide-backup-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            URL.revokeObjectURL(url);
            NotificationService.sendNotification('✅ Backup Downloaded!', {
              body: 'Your data has been exported',
              soundType: 'task',
            });
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600"
        >
          📥 Export Backup
        </motion.button>

        {/* Import Backup Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.json';
            fileInput.onchange = async (e: any) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                  try {
                    const data = JSON.parse(event.target?.result as string);
                    localStorage.setItem('tasktide_backup', JSON.stringify(data));
                    NotificationService.sendNotification('✅ Backup Imported!', {
                      body: 'Data restored successfully',
                      soundType: 'task',
                    });
                  } catch (error) {
                    alert('❌ Invalid backup file');
                  }
                };
                reader.readAsText(file);
              }
            };
            fileInput.click();
          }}
          className="px-4 py-2 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600"
        >
          📤 Import Backup
        </motion.button>
      </div>
    </motion.div>
  </motion.div>
)}

              {activeTab === 'tasks' && <TasksSection onSendNotification={(task) => NotificationService.sendTaskReminder(task)} />}
              {activeTab === 'pomodoro' && <PomodoroSection />}
              {activeTab === 'gamification' && <GamificationSection />}
              {activeTab === 'analytics' && <AnalyticsSection />}
              {activeTab === 'timetable' && <TimetableSection />}
              {activeTab === 'social' && <SocialSection />}
            </motion.div>
          </AnimatePresence>
        </main>

        <AIGuideChat />
      </div>
    </div>
  );
};

function MainApp() {
  const [user, setUser] = useState(null);
  const [isDark, setIsDark] = useState(false);

  const handleLogin = (username: string) => {
    setUser({ name: username, email: `${username}@example.com`, avatar: '👤' });
  };

  const handleLogout = () => {
    setUser(null);
  };

 if (!user) {
  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-purple-950 dark:to-slate-950">
        <div>
          <MockLogin onLogin={(userObj) => setUser({ name: userObj.username, email: `${userObj.username}@example.com`, avatar: '👤' })} />
          <button
            onClick={() => setIsDark(!isDark)}
            className="block mt-6 px-4 py-2 rounded bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white font-semibold mx-auto"
          >
            {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
      </div>
    </div>
  );
}


return (
  <>
    <PWAInstallPrompt />
    <App user={user} onLogout={handleLogout} isDark={isDark} setIsDark={setIsDark} />
  </>
);
}

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <MainApp />
  </React.StrictMode>
);
