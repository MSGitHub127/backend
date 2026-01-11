import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, User } from "lucide-react";

const messages = [
  { id: 1, role: "user", text: "I have a surprise birthday party on Friday night! 🎂" },
  { id: 2, role: "ai", text: " analyzing schedule..." },
  { id: 3, role: "ai", text: "No worries. I've moved your 'Physics Unit 4' study block to Thursday evening. Enjoy the party! 🎉" },
];

export default function ChatDemo() {
  const [visibleMessages, setVisibleMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const runAnimation = () => {
      setVisibleMessages([]);
      setIsTyping(false);

      setTimeout(() => {
        setVisibleMessages([messages[0]]);
        setIsTyping(true);
      }, 1000);

      setTimeout(() => {
        setIsTyping(false);
        setVisibleMessages([messages[0], messages[2]]);
      }, 3500);

      setTimeout(runAnimation, 8000);
    };

    runAnimation();
  }, []);

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl h-[400px] flex flex-col relative overflow-hidden">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-4">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="ml-auto text-xs text-gray-400 font-mono">Agent_v1.0</span>
        </div>

        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          <AnimatePresence>
            {visibleMessages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === "ai" ? "bg-indigo-600" : "bg-gray-600"
                }`}>
                  {msg.role === "ai" ? <Bot size={16} /> : <User size={16} />}
                </div>

                <div className={`p-3 rounded-2xl text-sm max-w-[80%] ${
                  msg.role === "ai" 
                    ? "bg-indigo-600/20 text-indigo-100 border border-indigo-500/30 rounded-tl-none" 
                    : "bg-white/10 text-gray-200 rounded-tr-none"
                }`}>
                  {msg.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                <Bot size={16} />
              </div>
              <div className="bg-indigo-600/20 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}