import { ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { Leaf, LayoutDashboard, ShoppingBasket } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const routerState = useRouterState();
  const isAdmin = routerState.location.pathname === '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-forest text-cream shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-sage/30 rounded-full p-2 group-hover:bg-sage/50 transition-colors">
              <Leaf className="w-6 h-6 text-cream" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-cream leading-tight">Green Roots Farm</h1>
              <p className="text-xs text-sage-light font-body">Certified Organic · Farm Fresh</p>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              to="/"
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                !isAdmin
                  ? 'bg-sage text-forest font-semibold shadow-sm'
                  : 'text-cream/80 hover:text-cream hover:bg-forest-light'
              }`}
            >
              <ShoppingBasket className="w-4 h-4" />
              <span className="hidden sm:inline">Order</span>
            </Link>
            <Link
              to="/admin"
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                isAdmin
                  ? 'bg-sage text-forest font-semibold shadow-sm'
                  : 'text-cream/80 hover:text-cream hover:bg-forest-light'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Farmer Dashboard</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="relative w-full h-40 sm:h-52 overflow-hidden">
        <img
          src="/assets/generated/farm-hero.dim_1200x400.png"
          alt="Green Roots Farm"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest/30 to-forest/60" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-cream px-4">
            <h2 className="text-2xl sm:text-3xl font-display font-bold drop-shadow-md">
              {isAdmin ? 'Farmer Dashboard' : 'Fresh From Our Fields'}
            </h2>
            <p className="text-sm sm:text-base text-cream/90 mt-1 font-body drop-shadow">
              {isAdmin
                ? 'Manage and review all incoming orders'
                : 'Handpicked organic vegetables, delivered to your door'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-forest text-cream/70 py-6 mt-auto">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm font-body">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-sage" />
            <span>© {new Date().getFullYear()} Green Roots Farm. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-1 text-cream/60">
            <span>Built with</span>
            <span className="text-terracotta">♥</span>
            <span>using</span>
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'organic-farm-shop')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sage-light hover:text-sage transition-colors underline underline-offset-2"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
