import { Calendar, Home, Shirt, Sparkles, User } from 'lucide-react';
import type { BottomTabId } from '../types/wardrobe';

interface BottomNavProps {
  activeTab: BottomTabId;
  onSelectTab: (tab: BottomTabId) => void;
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="하단 내비게이션"
      className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#EAE5DC] px-2 pt-1.5 pb-2.5 z-30"
    >
      <div className="grid grid-cols-5 items-end">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer"
        >
          <Home
            className={`w-[20px] h-[20px] ${
              activeTab === 'home' ? 'text-[#53436E] fill-[#53436E]' : 'text-[#78736D]'
            }`}
            strokeWidth={activeTab === 'home' ? 2 : 1.75}
          />
          <span
            className={`text-[10.5px] whitespace-nowrap ${
              activeTab === 'home' ? 'font-semibold text-[#53436E]' : 'font-medium text-[#78736D]'
            }`}
          >
            홈
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('wardrobe')}
          className="flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer"
        >
          <Shirt
            className={`w-[20px] h-[20px] ${
              activeTab === 'wardrobe' ? 'text-[#53436E]' : 'text-[#78736D]'
            }`}
            strokeWidth={activeTab === 'wardrobe' ? 2.2 : 1.75}
          />
          <span
            className={`text-[10.5px] whitespace-nowrap ${
              activeTab === 'wardrobe'
                ? 'font-semibold text-[#53436E]'
                : 'font-medium text-[#78736D]'
            }`}
          >
            내 옷장
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('styling')}
          className="flex flex-col items-center justify-center -mt-3 gap-0.5 cursor-pointer group"
        >
          <span className="w-[44px] h-[44px] rounded-full bg-[#53436E] text-white flex items-center justify-center shadow-md shadow-[#53436E]/25 group-active:scale-95 transition-transform">
            <Sparkles className="w-[20px] h-[20px]" strokeWidth={1.85} />
          </span>
          <span className="text-[10.5px] font-medium text-[#53436E] whitespace-nowrap">
            코디 추천
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('calendar')}
          className="flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer"
        >
          <Calendar
            className={`w-[20px] h-[20px] ${
              activeTab === 'calendar' ? 'text-[#53436E]' : 'text-[#78736D]'
            }`}
            strokeWidth={activeTab === 'calendar' ? 2.2 : 1.75}
          />
          <span
            className={`text-[10.5px] whitespace-nowrap ${
              activeTab === 'calendar'
                ? 'font-semibold text-[#53436E]'
                : 'font-medium text-[#78736D]'
            }`}
          >
            착용 기록
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('mypage')}
          className="flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer"
        >
          <User
            className={`w-[20px] h-[20px] ${
              activeTab === 'mypage' ? 'text-[#53436E] fill-[#53436E]/15' : 'text-[#78736D]'
            }`}
            strokeWidth={activeTab === 'mypage' ? 2.2 : 1.75}
          />
          <span
            className={`text-[10.5px] whitespace-nowrap ${
              activeTab === 'mypage'
                ? 'font-semibold text-[#53436E]'
                : 'font-medium text-[#78736D]'
            }`}
          >
            마이페이지
          </span>
        </button>
      </div>
    </nav>
  );
}
