import { useState, useRef, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import axios from "axios";
import { 
  Upload, Plus, Bot, Video, Send, Loader2, 
  ChevronLeft, ChevronRight, Calendar as CalIcon, Grid, Clock
} from "lucide-react";

export default function Dashboard({ userProfile }) { 
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [currentDateTitle, setCurrentDateTitle] = useState(""); 

  const calendarRef = useRef(null); 
  const chatEndRef = useRef(null);

  const [newEvent, setNewEvent] = useState({ name: "Chill / Party", day: "Monday" });
  
  // Safe Chat History Init
  const [chatHistory, setChatHistory] = useState([
    { 
      sender: "bot", 
      text: `Hi ${userProfile?.name || "there"}! 👋 I see you're a ${userProfile?.energy_peak || "Morning"} person. Upload your syllabus PDF to get started! 🚀` 
    }
  ]);

  // Scroll Chat to bottom safely
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // --- SAFE CALENDAR CONTROLS ---
  // We use "api?" to prevent crashing if calendar isn't ready
  const handleNext = () => { calendarRef.current?.getApi()?.next(); };
  const handlePrev = () => { calendarRef.current?.getApi()?.prev(); };
  const handleToday = () => { calendarRef.current?.getApi()?.today(); };
  
  const changeView = (viewName) => {
    calendarRef.current?.getApi()?.changeView(viewName);
  };

  // This function runs automatically whenever the calendar view updates (swiping, next/prev)
  const handleDatesSet = (dateInfo) => {
    setCurrentDateTitle(dateInfo.view.title);
  };

  // --- 1. HANDLE FILE UPLOAD ---
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setChatHistory(prev => [...prev, { sender: "bot", text: "Reading your syllabus... 🧠" }]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("http://127.0.0.1:8000/upload-syllabus", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setEvents(res.data.schedule); 
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: `Syllabus Locked In! 🔒 I found ${res.data.topics.length} topics.` }]);
    } catch (error) {
      console.error(error);
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: "Error reading file. Is backend running?" }]);
    }
  };

  // --- 2. ADD EVENT ---
  const handleAddEvent = async () => {
    setLoading(true);
    setChatHistory(prev => [...prev, { sender: "user", text: `I have a ${newEvent.name} on ${newEvent.day}.` }]);
    setChatHistory(prev => [...prev, { sender: "bot", text: "Negotiating your schedule... ⏳" }]);

    try {
      const res = await axios.post("http://127.0.0.1:8000/add-event", newEvent);
      setEvents(res.data.schedule);
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: res.data.agent_message }]);
    } catch (error) {
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: "Failed to negotiate schedule." }]);
    }
  };

  // --- 3. CHAT ---
  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput(""); 
    
    const newHistory = [...chatHistory, { sender: "user", text: userMsg }];
    setChatHistory(newHistory);
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/chat", { message: userMsg, history: newHistory });
      setLoading(false);
      
      let botReply = res.data.reply;
      if (typeof botReply === 'object') botReply = JSON.stringify(botReply);
      
      setChatHistory(prev => [...prev, { sender: "bot", text: botReply }]);
      if (res.data.new_schedule) setEvents(res.data.new_schedule);
    } catch (error) {
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: "Error in chat." }]);
    }
  };

// --- 4. EVENT CARD RENDERER (Updated Colors) ---
  const renderEventContent = (eventInfo) => {
    const title = eventInfo.event.title.toLowerCase();
    
    // Default Style (Study Topics)
    let borderClass = "border-indigo-500";
    let bgClass = "bg-indigo-500/10";
    let textClass = "text-indigo-200";

    // 1. MEALS (Green)
    // We now explicitly check for breakfast, lunch, dinner
    if (
        title.includes("meal") || 
        title.includes("break") || 
        title.includes("breakfast") || 
        title.includes("lunch") || 
        title.includes("dinner")
    ) {
        borderClass = "border-emerald-500";
        bgClass = "bg-emerald-500/10";
        textClass = "text-emerald-200";
    } 
    // 2. PARTIES / CHORES (Pink/Amber)
    else if (
        title.includes("party") || 
        title.includes("chill") || 
        title.includes("gym") ||
        title.includes("date")
    ) {
        borderClass = "border-pink-500";
        bgClass = "bg-pink-500/10";
        textClass = "text-pink-200";
    }

    // 3. BUSY / UNAVAILABLE (Red) <--- NEW: FOR STRICT "BUSY" SLOTS
    else if (
        title.includes("busy") || 
        title.includes("meeting") || 
        title.includes("class") || 
        title.includes("work") ||
        title.includes("no slot")
    ) {
        borderClass = "border-red-600";
        bgClass = "bg-red-600/20"; // Slightly darker background for emphasis
        textClass = "text-red-200";
    }

    // 4. WAKE UP (Yellow/Orange) <--- NEW
    else if (title.includes("wake") || title.includes("morning")) {
        borderClass = "border-yellow-500";
        bgClass = "bg-yellow-500/10";
        textClass = "text-yellow-200";
    }
    // 5. SLEEP (Dark Grey) <--- NEW
    else if (title.includes("sleep")) {
        borderClass = "border-gray-600";
        bgClass = "bg-gray-800";
        textClass = "text-gray-400";
    }

    return (
      <div className={`h-full w-full rounded-md border-l-[3px] ${borderClass} ${bgClass} p-1.5 transition hover:brightness-125 overflow-hidden`}>
        <div className={`font-semibold text-[10px] sm:text-[11px] leading-tight ${textClass}`}>
          {eventInfo.event.title}
        </div>
        <div className="text-[9px] text-white/40 mt-0.5 font-mono hidden sm:block">
           {eventInfo.timeText}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white font-sans overflow-hidden">
      
      {/* --- SIDEBAR --- */}
      <div className="w-[350px] bg-[#080808] border-r border-white/5 flex flex-col z-20">
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <Bot size={18} />
            </div>
            <div>
                <h1 className="font-bold text-sm">PrepIn Agent</h1>
                <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider">Online</span>
                </div>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {chatHistory.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 text-sm rounded-2xl ${
                  msg.sender === 'user' 
                    ? 'bg-white text-black rounded-tr-sm shadow-md' 
                    : 'bg-white/5 text-gray-300 border border-white/5 rounded-tl-sm'
                }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-gray-500 px-4 flex gap-2 items-center"><Loader2 size={12} className="animate-spin"/> Thinking...</div>}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 bg-[#080808] border-t border-white/5 space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                <label className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-full text-xs cursor-pointer border border-white/5 transition">
                    <Upload size={12}/> Syllabus
                    <input type="file" className="hidden" onChange={handleUpload} accept=".pdf"/>
                </label>
                <button onClick={handleAddEvent} className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-full text-xs cursor-pointer border border-white/5 transition">
                    <Plus size={12}/> Quick Event
                </button>
            </div>

            <div className="relative group">
                <input 
                  className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 focus:outline-none transition placeholder-gray-600"
                  placeholder="Ask for a change..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                />
                <button 
                  onClick={handleSendChat}
                  disabled={!chatInput.trim()}
                  className="absolute right-2 top-2 p-1.5 bg-white/10 rounded-lg text-white hover:bg-indigo-600 transition disabled:opacity-0"
                >
                  <Send size={14} />
                </button>
            </div>
        </div>
      </div>

      {/* --- CALENDAR AREA --- */}
      <div className="flex-1 flex flex-col bg-[#050505] relative">
        <div className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-[#050505]">
            <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold tracking-tight">{currentDateTitle}</h2>
                <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/5">
                    <button onClick={handlePrev} className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white transition"><ChevronLeft size={16}/></button>
                    <button onClick={handleToday} className="px-3 text-xs font-medium text-gray-400 hover:text-white transition">Today</button>
                    <button onClick={handleNext} className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white transition"><ChevronRight size={16}/></button>
                </div>
            </div>

            <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/5">
                <button onClick={() => changeView('timeGridDay')} className="p-2 hover:bg-white/10 rounded text-gray-400 hover:text-white transition" title="Day"><Clock size={16}/></button>
                <button onClick={() => changeView('timeGridWeek')} className="p-2 hover:bg-white/10 rounded text-gray-400 hover:text-white transition" title="Week"><Grid size={16}/></button>
                <button onClick={() => changeView('dayGridMonth')} className="p-2 hover:bg-white/10 rounded text-gray-400 hover:text-white transition" title="Month"><CalIcon size={16}/></button>
            </div>
        </div>

        <div className="flex-1 p-0 overflow-hidden relative">
            <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="timeGridWeek"
                headerToolbar={false}
                events={events}
                eventContent={renderEventContent}
                height="100%"
                slotMinTime="06:00:00"
                slotMaxTime="24:00:00"
                allDaySlot={false}
                nowIndicator={true}
                datesSet={handleDatesSet} /* <--- SAFE WAY TO GET TITLE */
                dayHeaderFormat={{ weekday: 'short', day: 'numeric' }}
            />
        </div>
      </div>
    </div>
  );
}