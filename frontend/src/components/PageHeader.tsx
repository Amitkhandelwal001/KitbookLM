import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export const PageHeader = ({ icon: Icon, iconClassName = 'text-primary', title, description, children }: PageHeaderProps) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6 md:mb-8">
    <div>
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
        <Icon className={`w-7 h-7 md:w-8 md:h-8 flex-shrink-0 ${iconClassName}`} />
        {title}
      </h1>
      <p className="text-sm md:text-base text-zinc-400 mt-2">{description}</p>
    </div>
    {children}
  </div>
);
