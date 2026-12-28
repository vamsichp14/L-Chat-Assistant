import { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SliderProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: 'sm' | 'md' | 'lg' | 'xl';
}

const widthClasses = {
  sm: 'w-[80vw]',
  md: 'w-[80vw]',
  lg: 'w-[80vw]',
  xl: 'w-[80vw]',
};

export const Slider = ({ isOpen, onClose, title, children, width = 'lg' }: SliderProps) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 transition-opacity duration-300 animate-in fade-in-0"
        onClick={onClose}
      />

      {/* Slider Panel */}
      <div
        className={cn(
          'fixed right-0 top-0 h-full bg-card border-l border-border shadow-2xl z-50 overflow-hidden flex flex-col',
          'transform transition-transform duration-300 ease-out',
          'animate-in slide-in-from-right-full',
          widthClasses[width]
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </>
  );
};
