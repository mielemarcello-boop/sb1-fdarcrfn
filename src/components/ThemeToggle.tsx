import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Theme } from '../lib/theme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle }) => {
  return (
    <motion.button
      onClick={onToggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="relative w-12 h-6 bg-stone-200 dark:bg-stone-700 rounded-full p-1 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2 dark:focus:ring-stone-500 dark:focus:ring-offset-stone-900"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Toggle Background */}
      <div className="absolute inset-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 dark:from-blue-600 dark:to-purple-600 opacity-20 transition-opacity duration-300" />
      
      {/* Toggle Knob */}
      <motion.div
        className="relative w-4 h-4 bg-white dark:bg-stone-100 rounded-full shadow-sm flex items-center justify-center"
        animate={{
          x: theme === 'dark' ? 0 : 24,
        }}
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30
        }}
      >
        {/* Icon */}
        <motion.div
          animate={{
            rotate: theme === 'dark' ? 0 : 180,
            scale: theme === 'dark' ? 1 : 0.8
          }}
          transition={{ duration: 0.3 }}
        >
          {theme === 'dark' ? (
            <Moon className="w-2.5 h-2.5 text-stone-600" />
          ) : (
            <Sun className="w-2.5 h-2.5 text-amber-600" />
          )}
        </motion.div>
      </motion.div>
    </motion.button>
  );
};

export default ThemeToggle;