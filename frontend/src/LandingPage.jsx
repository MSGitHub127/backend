import { ArrowRight, Lock, Sparkles } from "lucide-react";
import ChatDemo from "./components/ChatDemo";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-indigo-500/30 overflow-hidden font-sans">
      
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tighter">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <Lock size={18} className="text-white" />
          </div>
          PrepIn
        </div>
        <button className="text-sm text-gray-400 hover:text-white transition-colors">Login</button>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-12 lg:py-20 grid lg:grid-cols-2 gap-12 items-center">
        
        {/* Left: Copy */}
        <div className="space-y-8 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/30 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
            <Sparkles size={12} />
            <span>AI-Powered Academic Weapon</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
            Your Syllabus, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              Locked In.
            </span>
          </h1>
          
          <p className="text-lg text-gray-400 max-w-md leading-relaxed">
            The first academic planner that <strong>negotiates with your life</strong>. 
            Got a party? We'll move your study blocks instantly. 
            No guilt. No failures.
          </p>
          
          <div className="flex items-center gap-4">
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-semibold transition-all flex items-center gap-2 group">
              Start Planning
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="text-gray-400 hover:text-white px-6 py-4 font-medium transition-colors">
              See How It Works
            </button>
          </div>

          <div className="pt-8 flex items-center gap-8 border-t border-white/5">
            <div>
              <div className="text-2xl font-bold text-white">4.0</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">GPA Secured</div>
            </div>
          </div>
        </div>

        {/* Right: The Visual Demo */}
        <div className="relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] -z-10" />
          <ChatDemo />
        </div>
      </main>
    </div>
  );
}