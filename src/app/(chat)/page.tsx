import { EmptyState } from '@/shared/components/states/EmptyState';

export default function ChatPage() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <EmptyState
        title="No conversation selected"
        description="Search for a user or pick an existing conversation to start chatting."
      />
    </div>
  );
}
