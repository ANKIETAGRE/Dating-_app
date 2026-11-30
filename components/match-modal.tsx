"use client";

interface MatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: {
    id: number;
    name: string;
    age: number;
    photo: string;
  };
}

export default function MatchModal({ isOpen, onClose, match }: MatchModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-[24px] border-2 border-[#15121d] shadow-[3px_3px_0_#15121d] p-8 text-center transform scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-5xl font-extrabold text-[#d81e63] mb-2">It&apos;s a match!</div>
        <p className="text-[#15121d] text-xl font-bold mb-6">
          You and {match.name} like each other 💘
        </p>

        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#ffe4ef] bg-[#f6f4fa] flex-shrink-0">
            <img src={match.photo} alt={match.name} className="w-full h-full object-cover" />
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-5 bg-[#15121d] text-white font-bold rounded-full shadow-[3px_3px_0_#15121d] hover:bg-[#d81e63] hover:shadow-[3px_3px_0_#d81e63] active:translate-[3px_3px] active:shadow-none transition-all"
        >
          Keep Swiping
        </button>
      </div>
    </div>
  );
}
