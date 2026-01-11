import { useState } from "react";
import { Sun, Moon, Coffee, ArrowRight, User, Utensils, BookOpen, Zap } from "lucide-react";
import axios from "axios"; // <--- 1. IMPORT AXIOS HERE

export default function Setup({ onComplete }) {
  const [formData, setFormData] = useState({
    name: "",
    wake_time: "07:00",
    sleep_time: "23:00",
    energy_peak: "Morning",
    breakfast: "09:00",
    lunch: "13:00",
    dinner: "20:00",
    // New Fields for Scheduling Logic
    target_hours: "4",
    study_start: "10:00",
    study_end: "18:00",
    session_duration: "60" // Default: 60 mins
  });

  const handleSubmit = async () => {
    if (!formData.name) return;
    
    // Transform data for the Backend
    const finalData = {
        ...formData,
        meal_times: [formData.breakfast, formData.lunch, formData.dinner],
        // Ensure numbers are sent as integers
        target_hours: parseInt(formData.target_hours),
        session_duration: parseInt(formData.session_duration)
    };

    try {
        // --- 2. THE MISSING PIECE: SEND DATA TO PYTHON BACKEND ---
        await axios.post("http://127.0.0.1:8000/update-profile", finalData);
        // ---------------------------------------------------------
        
        // Only move to dashboard if backend update succeeds
        onComplete(finalData);
    } catch (error) {
        console.error("Failed to update profile:", error);
        alert("Could not connect to Backend. Is the python server running?");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px]"></div>

      <div className="max-w-2xl w-full space-y-6 z-10 my-10">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-white">
            Hello, Human.
          </h1>
          <p className="text-gray-400 text-sm">
            I am PrepIn. Let's calibrate your biological and academic clock.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-gray-900/50 backdrop-blur border border-white/10 p-8 rounded-2xl space-y-8 shadow-2xl">
          
          {/* Row 1: Identity */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <User size={12} /> What should I call you?
            </label>
            <input 
              type="text" 
              placeholder="Enter your name"
              className="w-full bg-black/40 border border-gray-700 rounded-xl p-3 text-lg focus:border-indigo-500 focus:outline-none transition"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          {/* Row 2: Bio-Rhythm (Sleep) */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <Sun size={12} /> Wake Up
              </label>
              <input 
                type="time" 
                className="w-full bg-black/40 border border-gray-700 rounded-xl p-3 text-sm focus:border-indigo-500 focus:outline-none"
                value={formData.wake_time}
                onChange={(e) => setFormData({...formData, wake_time: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <Moon size={12} /> Shutdown
              </label>
              <input 
                type="time" 
                className="w-full bg-black/40 border border-gray-700 rounded-xl p-3 text-sm focus:border-indigo-500 focus:outline-none"
                value={formData.sleep_time}
                onChange={(e) => setFormData({...formData, sleep_time: e.target.value})}
              />
            </div>
          </div>

          {/* Row 3: Fuel Stops (Meals) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Utensils size={12} /> Fuel Stops (Break/Lunch/Dinner)
            </label>
            <div className="grid grid-cols-3 gap-2">
                <input 
                  type="time" 
                  className="bg-black/40 border border-gray-700 rounded-xl p-2 text-xs text-center focus:border-indigo-500 focus:outline-none"
                  value={formData.breakfast}
                  onChange={(e) => setFormData({...formData, breakfast: e.target.value})}
                />
                <input 
                  type="time" 
                  className="bg-black/40 border border-gray-700 rounded-xl p-2 text-xs text-center focus:border-indigo-500 focus:outline-none"
                  value={formData.lunch}
                  onChange={(e) => setFormData({...formData, lunch: e.target.value})}
                />
                <input 
                  type="time" 
                  className="bg-black/40 border border-gray-700 rounded-xl p-2 text-xs text-center focus:border-indigo-500 focus:outline-none"
                  value={formData.dinner}
                  onChange={(e) => setFormData({...formData, dinner: e.target.value})}
                />
            </div>
          </div>

          {/* Row 4: Academic Strategy */}
          <div className="p-4 bg-indigo-900/10 border border-indigo-500/20 rounded-xl space-y-4">
             <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm uppercase tracking-wider">
                <BookOpen size={16} /> Strategy
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                {/* Target Hours */}
                <div className="space-y-2">
                   <label className="text-[10px] text-gray-400 uppercase">Target Hours / Day</label>
                   <input 
                     type="number" 
                     className="w-full bg-black/50 border border-indigo-500/30 rounded-lg p-2 text-white focus:border-indigo-500 focus:outline-none"
                     value={formData.target_hours}
                     onChange={(e) => setFormData({...formData, target_hours: e.target.value})}
                   />
                </div>

                {/* Session Fragmentation */}
                <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                      <Zap size={10}/> Focus Span
                    </label>
                    <select 
                      className="w-full bg-black/50 border border-indigo-500/30 rounded-lg p-2 text-sm text-white focus:outline-none cursor-pointer"
                      value={formData.session_duration}
                      onChange={(e) => setFormData({...formData, session_duration: e.target.value})}
                    >
                      <option value="25">🍅 Pomodoro (25m)</option>
                      <option value="45">⏱️ Class Style (45m)</option>
                      <option value="60">🧠 Deep Work (60m)</option>
                      <option value="90">🦍 Monk Mode (90m)</option>
                    </select>
                 </div>

                {/* Preferred Window */}
                <div className="col-span-2 space-y-2">
                   <label className="text-[10px] text-gray-400 uppercase">Preferred Study Window</label>
                   <div className="flex gap-2 items-center">
                      <input 
                        type="time" 
                        className="flex-1 bg-black/50 border border-indigo-500/30 rounded-lg p-2 text-sm focus:border-indigo-500 focus:outline-none"
                        value={formData.study_start}
                        onChange={(e) => setFormData({...formData, study_start: e.target.value})}
                      />
                      <span className="text-gray-500">-</span>
                      <input 
                        type="time" 
                        className="flex-1 bg-black/50 border border-indigo-500/30 rounded-lg p-2 text-sm focus:border-indigo-500 focus:outline-none"
                        value={formData.study_end}
                        onChange={(e) => setFormData({...formData, study_end: e.target.value})}
                      />
                   </div>
                </div>
             </div>
          </div>

          {/* Action Button */}
          <button 
            onClick={handleSubmit}
            className="w-full bg-white text-black font-bold text-lg p-4 rounded-xl hover:bg-gray-200 transition flex items-center justify-center gap-2 group shadow-lg shadow-white/10"
          >
            Generate Schedule 
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform"/>
          </button>

        </div>
      </div>
    </div>
  );
}