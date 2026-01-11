import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import axios from "axios";
import { Upload, Plus, Bot, Video, Send, Loader2 } from "lucide-react";

export default function Dashboard({ userProfile }) { 
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chatInput, setChatInput] = useState("");

  // Event State (for the quick "Add Party" button)
  const [newEvent, setNewEvent] = useState({ name: "Chill / Party", day: "Monday" });

  // Initialize Chat with User's Name and Energy Peak
  const [chatHistory, setChatHistory] = useState([
    { 
      sender: "bot", 
      text: `Hi ${userProfile.name}! 👋 I see you're a ${userProfile.energy_peak} person. Upload your syllabus PDF to get started! 🚀` 
    }
  ]);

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
      
      setEvents(res.data.schedule); // <--- THIS UPDATES THE VISUAL CALENDAR

      setLoading(false);
      setChatHistory(prev => [
        ...prev, 
        { sender: "bot", text: `Syllabus Locked In! 🔒 I found ${res.data.topics.length} topics. The schedule is strictly based on your ${userProfile.target_hours}-hour goal.` }
      ]);
    } catch (error) {
      console.error(error);
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: "Error reading file. Check the backend terminal!" }]);
    }
  };

  // --- 2. HANDLE ADD EVENT (The Negotiation) ---
  const handleAddEvent = async () => {
    setLoading(true);
    setChatHistory(prev => [...prev, { sender: "user", text: `I have a ${newEvent.name} on ${newEvent.day}.` }]);
    setChatHistory(prev => [...prev, { sender: "bot", text: "Negotiating your schedule... ⏳" }]);

    try {
      const res = await axios.post("http://127.0.0.1:8000/add-event", newEvent);
      
      setEvents(res.data.schedule); // Update Calendar
      setLoading(false);
      
      // The Coach's response
      setChatHistory(prev => [...prev, { sender: "bot", text: res.data.agent_message }]);
    } catch (error) {
      console.error(error);
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: "Failed to negotiate schedule. Check backend." }]);
    }
  };

  // --- 3. HANDLE CHAT (Q&A) ---
  const handleSendChat = async () => {
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput(""); // Clear input
    
    // 1. Update UI immediately
    const newHistory = [...chatHistory, { sender: "user", text: userMsg }];
    setChatHistory(newHistory);
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/chat", { 
        message: userMsg,
        history: newHistory
      });
      
      setLoading(false);

      // --- SAFETY FIX: Ensure reply is a string ---
      let botReply = res.data.reply;
      if (typeof botReply === 'object') {
          botReply = JSON.stringify(botReply); // Force it to text to prevent crash
      }
      
      setChatHistory([...newHistory, { sender: "bot", text: botReply }]);

      // --- UPDATE CALENDAR ---
      if (res.data.new_schedule && Array.isArray(res.data.new_schedule)) {
          setEvents(res.data.new_schedule);
          console.log("📅 Calendar Updated by AI!");
      }

    } catch (error) {
      console.error("Chat Error:", error);
      setLoading(false);
      setChatHistory(prev => [...prev, { sender: "bot", text: "Something went wrong. Check console (F12)." }]);
    }
  }; // <--- THIS WAS MISSING! This closes the Chat function so the rest can run.

  // --- 4. CUSTOM CALENDAR EVENT (With Video Links) ---
  const renderEventContent = (eventInfo) => {
    return (
      <div className="overflow-hidden p-1 h-full flex flex-col justify-start">
        <div className="font-bold text-xs">{eventInfo.event.title}</div>
        
        {/* Show YouTube Link if available */}
        {eventInfo.event.extendedProps.videoLink && (
          <a 
            href={eventInfo.event.extendedProps.videoLink} 
            target="_blank" 
            rel="noreferrer"
            className="mt-1 flex items-center gap-1 text-[10px] bg-white/20 hover:bg-white/40 px-1.5 py-0.5 rounded transition w-fit"
            onClick={(e) => e.stopPropagation()} // Prevent calendar click
          >
            <Video size={10} /> Watch
          </a>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white font-sans overflow-hidden">
      
      {/* --- LEFT SIDEBAR (The Agent) --- */}
      <div className="w-96 bg-gray-900 border-r border-white/10 flex flex-col shadow-2xl z-20">
        
        {/* Header */}
        <div className="p-5 border-b border-white/5 bg-gray-900/95 backdrop-blur flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-xl text-indigo-400">
            <Bot size={24} /> PrepIn
          </div>
          <span className="text-[10px] font-mono text-gray-500 border border-gray-700 px-1.5 py-0.5 rounded">
            AGENT ACTIVE
          </span>
        </div>

        {/* Chat History Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-700">
          {chatHistory.map((msg, index) => (
            <div 
              key={index} 
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user' 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start animate-pulse">
               <div className="bg-gray-800/50 text-indigo-400 text-xs px-3 py-2 rounded-xl flex items-center gap-2">
                 <Loader2 size={12} className="animate-spin" /> Thinking...
               </div>
             </div>
          )}
        </div>

        {/* Interaction Area */}
        <div className="p-4 bg-gray-900 border-t border-white/5 space-y-4">
          
          {/* Quick Actions Row */}
          <div className="flex gap-2 pb-2 overflow-x-auto scrollbar-hide">
            {/* Upload Button */}
            <label className="flex-shrink-0 flex items-center gap-2 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg cursor-pointer hover:border-indigo-500 hover:text-indigo-400 transition text-xs font-medium text-gray-300">
              <Upload size={14} />
              <span>PDF</span>
              <input type="file" onChange={handleUpload} className="hidden" accept=".pdf" />
            </label>
            
            {/* Add Party Shortcut */}
            <button 
              onClick={handleAddEvent} 
              disabled={loading}
              className="flex-shrink-0 flex items-center gap-2 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg hover:border-pink-500 hover:text-pink-400 transition text-xs font-medium text-gray-300 disabled:opacity-50"
            >
              <Plus size={14} /> 
              <span>Add Party (Mon)</span>
            </button>
          </div>

          {/* Chat Input Field */}
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Ask: 'When is my next break?'" 
              className="flex-1 bg-black/40 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-white placeholder-gray-500"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
            />
            <button 
              onClick={handleSendChat}
              disabled={loading || !chatInput.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition shadow-lg shadow-indigo-900/20 disabled:opacity-50 disabled:hover:bg-indigo-600"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* --- RIGHT CONTENT (Calendar) --- */}
      <div className="flex-1 p-2 bg-[#050505] relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/10 via-[#050505] to-[#050505] pointer-events-none"></div>
        
        <div className="h-full bg-gray-900/40 border border-white/5 rounded-2xl p-4 backdrop-blur-sm shadow-2xl overflow-hidden relative z-10">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="timeGridDay"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'timeGridDay,timeGridThreeDay'
            }}
            views={{
              timeGridThreeDay: {
                type: 'timeGrid',
                duration: { days: 3 },
                buttonText: '3 Day'
              }
            }}
            events={events}
            eventContent={renderEventContent}
            height="100%"
            slotMinTime="08:00:00"
            slotMaxTime="23:00:00"
            allDaySlot={false}
            nowIndicator={true}
            slotEventOverlap={false}
            eventBackgroundColor="transparent"
            eventBorderColor="transparent"
          />
        </div>
      </div>
    </div>
  );
}