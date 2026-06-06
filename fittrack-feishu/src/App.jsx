import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, CalendarDays, UtensilsCrossed, Settings, BookOpen, LogOut } from 'lucide-react';
import { useAuth } from './AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Plan from './pages/Plan';
import Calendar from './pages/Calendar';
import Meals from './pages/Meals';
import Library from './pages/Library';
import Profile from './pages/Profile';

const NAV = [
  { to:'/',           label:'首页',   icon: Home },
  { to:'/plan',       label:'计划',   icon: Dumbbell },
  { to:'/calendar',   label:'日历',   icon: CalendarDays },
  { to:'/meals',      label:'饮食',   icon: UtensilsCrossed },
  { to:'/library',    label:'动作库', icon: BookOpen },
  { to:'/profile',    label:'我的',   icon: Settings }
];

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-12 text-center text-gray-500">加载中...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-8 md:pl-64">
      <aside className="hidden md:flex md:flex-col fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-100 px-4 py-6 z-30">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-orange-600 flex items-center justify-center" style={{ boxShadow:'0 6px 16px rgba(249,115,22,.35)' }}>
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-lg">FitTrack</div>
            <div className="text-xs text-gray-500">{user.email}</div>
          </div>
        </div>
        <nav className="space-y-1 flex-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${isActive ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-700 hover:bg-gray-100'}`}>
              <Icon className="w-5 h-5" /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-gray-500 hover:bg-gray-100 text-sm">
          <LogOut className="w-4 h-4" />退出登录
        </button>
      </aside>

      <main className="px-4 pt-6 md:px-8 md:pt-8 max-w-3xl mx-auto">
        <Routes>
          <Route path="/"          element={<Protected><Dashboard /></Protected>} />
          <Route path="/plan"      element={<Protected><Plan /></Protected>} />
          <Route path="/calendar"  element={<Protected><Calendar /></Protected>} />
          <Route path="/meals"     element={<Protected><Meals /></Protected>} />
          <Route path="/library"   element={<Protected><Library /></Protected>} />
          <Route path="/profile"   element={<Protected><Profile /></Protected>} />
          <Route path="/login"     element={<Navigate to="/" replace />} />
          <Route path="/register"  element={<Navigate to="/" replace />} />
          <Route path="*"          element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40 grid grid-cols-6">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center py-2.5 gap-0.5 ${isActive ? 'text-brand-600' : 'text-gray-500'}`}>
            <Icon className="w-5 h-5" /><span className="text-[11px]">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
