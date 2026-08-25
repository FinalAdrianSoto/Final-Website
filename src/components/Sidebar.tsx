import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronRight } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: string) => void;
  isDark: boolean;
  isSerif: boolean;
}

export default function Sidebar({ isOpen, onClose, onNavigate, isDark, isSerif }: SidebarProps) {
  const menuItems = [
    {
      title: 'Photography',
      id: 'photography',
      sub: ['Portraits', 'Photoseries']
    },
    {
      title: 'Architecture',
      id: 'architecture',
      sub: [
        { name: 'Dan Dunham', id: 'dan-dunham' },
        { name: 'Wynwood', id: 'wynwood-mix-use' },
        { name: 'Bonnet', id: 'bonnet-museum' }
      ]
    },
    {
      title: 'Contact',
      id: 'contact',
      sub: ['About Me']
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm pointer-events-auto"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 left-0 bottom-0 w-80 z-[70] pointer-events-auto ${
              isDark ? 'bg-black text-white' : 'bg-white text-black'
            } shadow-2xl p-8 flex flex-col`}
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className={`text-xl ${isSerif ? 'font-serif italic' : 'font-display'} tracking-widest uppercase`}>Menu</h2>
              <button onClick={onClose} className={`p-2 ${isDark ? 'hover:bg-[#e6007e]/10' : 'hover:bg-pink-accent/10'} rounded-full transition-colors`}>
                <X size={24} />
              </button>
            </div>

            <nav className="flex-1 space-y-8">
              {menuItems.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + idx * 0.1 }}
                >
                  <button
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className={`text-2xl ${isSerif ? 'font-serif italic' : 'font-display'} font-light tracking-wider ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-colors flex items-center gap-2 group`}
                  >
                    {item.title}
                    <ChevronRight size={20} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  
                  {item.sub.length > 0 && (
                    <div className={`mt-4 ml-4 space-y-2 border-l ${isDark ? "border-[#e6007e]/20" : "border-pink-accent/20"} pl-4`}>
                      {item.sub.map((sub) => {
                        const subName = typeof sub === 'string' ? sub : sub.name;
                        const subId = typeof sub === 'string' ? sub.toLowerCase().replace(' ', '') : sub.id;
                        return (
                          <button
                            key={subId}
                            onClick={() => {
                              onNavigate(subId);
                              onClose();
                            }}
                            className={`block text-sm ${isSerif ? 'font-serif italic' : 'font-sans'} text-gray-400 ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-colors`}
                          >
                            {subName}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              ))}
            </nav>

            <div className="pt-8 border-t border-white/10">
              <p className={`text-[10px] tracking-[0.3em] uppercase text-gray-500 ${isSerif ? 'font-serif italic' : 'font-display'}`}>
                Photos By Soto Digital Studio
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
