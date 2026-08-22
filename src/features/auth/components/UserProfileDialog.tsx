'use client';

import { Modal } from '@/shared/components/ui/Modal';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';

interface UserProfileDialogProps {
  open: boolean;
  onClose: () => void;
}

export function UserProfileDialog({ open, onClose }: UserProfileDialogProps) {
  const { user, logout } = useAuth();

  if (!user) return null;

  const handleLogout = () => {
    onClose();
    logout();
  };

  return (
    <Modal open={open} onClose={onClose} title="My Profile">
      <div className="space-y-6">
        {/* Profile Hero Avatar */}
        <div className="flex flex-col items-center justify-center p-6 bg-bg-subtle/50 rounded-2xl border border-border/40">
          <Avatar
            name={user.name || 'User'}
            size="lg"
            className="!h-24 !w-24 !text-3xl rounded-full mb-3 border-2 border-border shadow-sm"
          />
          <h3 className="text-lg font-bold text-text-primary text-center">
            {user.name || 'Anonymous User'}
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            {user.phone || 'Online'}
          </p>
        </div>

         

        {/* Action Footer */}
        <div className="flex items-center justify-center pt-2 border-t border-border/40">
          

          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 text-sm rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold transition-all cursor-pointer shadow-xs"
          >
            Sign Out
          </button>
        </div>
      </div>
    </Modal>
  );
}
