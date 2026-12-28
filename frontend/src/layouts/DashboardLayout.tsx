import { Suspense } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { PageTransition } from './PageTransition';
import { SidebarHighlight } from './SidebarHighlight';
import { LayoutDashboard, MessageSquare, Compass, Calendar, BookOpen, LogOut, FileText, PenTool, Video, ArrowLeft, Loader2 } from 'lucide-react';

export const DashboardLayout = () => {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const queryClient = useQueryClient();
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard';
  // These pages manage their own height and spacing
  const isFullHeight = ['/chat', '/whiteboard'].includes(location.pathname);

  const logout = async () => {
    await authClient.signOut();
    queryClient.clear(); // don't show this user's cached data to the next one
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Uploads', href: '/uploads', icon: FileText },
    { name: 'AI Chat', href: '/chat', icon: MessageSquare },
    { name: 'Study Notes', href: '/notes', icon: BookOpen },
    { name: 'Video Highlights', href: '/video', icon: Video },
    { name: 'Explore', href: '/explore', icon: Compass },
    { name: 'Whiteboard', href: '/whiteboard', icon: PenTool },
    { name: 'Calendar', href: '/calendar', icon: Calendar },
  ];

  return (
    <div className="flex h-dvh bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card/30 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-primary-foreground">
            K
          </div>
          <span className="text-xl font-semibold tracking-tight">KitbookLM</span>
        </div>
        
        <nav className="relative isolate flex-1 min-h-0 overflow-y-auto px-4 space-y-2 mt-4">
          <SidebarHighlight path={location.pathname} />
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.href);
            return (
              <Link key={item.name} to={item.href} aria-current={isActive ? 'page' : undefined}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start gap-3 ${isActive ? 'hover:bg-transparent' : 'text-muted-foreground'}`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-2 py-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 truncate">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground mt-2" onClick={logout}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden relative">
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
        
        {/* Mobile Header */}
        <header className="h-14 flex-shrink-0 border-b border-border flex items-center px-4 md:hidden">
          {!isDashboard && (
            <Link
              to="/dashboard"
              aria-label="Back to dashboard"
              className="-ml-2 mr-1 w-11 h-11 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground active:bg-secondary/50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
          )}
          <span className="text-lg font-semibold">KitbookLM</span>
          {isDashboard && (
            <button
              onClick={logout}
              className="ml-auto -mr-2 h-11 px-2 flex items-center gap-2 rounded-lg text-sm text-muted-foreground hover:text-foreground active:bg-secondary/50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          )}
        </header>

        {/* Page Content */}
        <div className={`flex-1 min-h-0 z-10 ${isFullHeight ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8'}`}>
          <Suspense
            fallback={
              <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            }
          >
            <PageTransition key={location.pathname} fadeOnly={isFullHeight}>
              <Outlet />
            </PageTransition>
          </Suspense>
        </div>
      </main>
    </div>
  );
};
