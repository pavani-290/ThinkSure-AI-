import React from 'react';
import { motion } from 'motion/react';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { signInWithGoogle, logout, auth } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';

export const Auth: React.FC = () => {
  const [user, loading] = useAuthState(auth);
  const [error, setError] = React.useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Failed to sign in');
      }
    }
  };

  if (loading) return <div className="w-8 h-8 border-2 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />;

  return (
    <div className="flex items-center gap-4">
      {error && (
        <div className="text-[10px] text-red-500 font-bold bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20">
          {error}
        </div>
      )}
      {user ? (
        <div className="flex items-center gap-4 p-1 pr-4 rounded-full bg-white/5 border border-white/10">
          <img 
            src={user.photoURL || ''} 
            alt={user.displayName || ''} 
            className="w-8 h-8 rounded-full border border-white/10"
          />
          <div className="hidden sm:block">
            <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Logged in as</p>
            <p className="text-xs text-white font-bold truncate max-w-[100px]">{user.displayName}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-full hover:bg-red-500/20 text-white/20 hover:text-red-500 transition-all"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          onClick={handleSignIn}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold transition-all shadow-lg shadow-orange-500/20"
        >
          <LogIn className="w-4 h-4" />
          Sign in with Google
        </button>
      )}
    </div>
  );
};
