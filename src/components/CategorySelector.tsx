import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { Category } from '../types';
import { cn } from '../utils/cn';

interface CategorySelectorProps {
  selected: Category;
  onChange: (category: Category) => void;
}

const categories: Category[] = [
  'Electronics',
  'Fashion',
  'Cosmetics',
  'Home & Garden',
  'Toys',
  'Sports',
  'Automotive',
  'Health',
  'Other'
];

export const CategorySelector: React.FC<CategorySelectorProps> = ({ selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white transition-all focus:border-orange-500/50 outline-none"
      >
        <span className="text-sm font-medium">{selected || 'Select category'}</span>
        <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute z-50 bottom-full left-0 w-full mb-2 p-2 rounded-2xl bg-[#0F1115] border border-white/10 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                onChange(category);
                setIsOpen(false);
              }}
              className={cn(
                "w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                selected === category 
                  ? "bg-orange-500/10 text-orange-500" 
                  : "text-white/40 hover:bg-white/5 hover:text-white"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
