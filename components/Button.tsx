import React from 'react';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'accent';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  onClick, 
  children, 
  className = '', 
  variant = 'primary',
  disabled = false 
}) => {
  const baseStyles = "px-8 py-3 rounded-full font-bold text-xl shadow-[0_4px_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-[4px] transition-all transform duration-100 select-none";
  
  const variants = {
    primary: "bg-green-500 hover:bg-green-400 text-white border-b-4 border-green-700",
    secondary: "bg-blue-500 hover:bg-blue-400 text-white border-b-4 border-blue-700",
    accent: "bg-orange-500 hover:bg-orange-400 text-white border-b-4 border-orange-700",
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};