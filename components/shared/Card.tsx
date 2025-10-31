import React, { ReactNode } from 'react';

interface CardProps {
  title: string;
  icon?: React.ReactNode;
  children: ReactNode;
  className?: string;
  titleActions?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, icon, children, className = '', titleActions }) => {
  return (
    <div className={`bg-slate-800 rounded-lg shadow-lg p-6 border border-slate-700 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          {icon && <div className="mr-3 text-indigo-400">{icon}</div>}
          <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
        </div>
        {titleActions && <div>{titleActions}</div>}
      </div>
      <div className="text-slate-400">
        {children}
      </div>
    </div>
  );
};

export default Card;