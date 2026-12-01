import { useEffect, useRef } from 'react';
import { Lightbulb, Settings } from 'lucide-react';
import { GarmentImage } from '../components/GarmentImage';
import type { CalendarLog, OutfitLook, UserPreferences, WardrobeItem } from '../types/wardrobe';

interface MyPageScreenProps {
  items: WardrobeItem[];
  outfits: OutfitLook[];
  calendarLogs: CalendarLog[];
  preferences: UserPreferences;
  focusSection: 'profile' | 'calendar';
  onOpenSettings: () => void;
  onOpenStyling: (outfitId?: string) => void;
  onRecommendUnworn: () => void;
  onOpenScheduleModal: (day?: number) => void;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function MyPageScreen({
  items,
  outfits,
  calendarLogs,
  preferences,
  focusSection,
  onOpenSettings,
  onOpenStyling,
  onRecommendUnworn,
  onOpenScheduleModal,
}: MyPageScreenProps) {
  const topRef = useRef<HTMLDivElement | null>(null);
  const calendarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (focusSection === 'calendar' && calendarRef.current) {
      calendarRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (focusSection === 'profile' && topRef.current) {
      topRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [focusSection]);

  const savedCount = outfits.filter((o) => o.saved).length + 3; // matches 6 saved looks baseline
  const recordedDays = 12 + calendarLogs.filter((l) => l.type === 'worn').length;

  const mostWornItems = [...items].sort((a, b) => b.wearCount - a.wearCount).slice(0, 2);
  const unwornItems = items.filter((i) => i.daysSinceWorn >= 30).slice(0, 2);

  const logByDay = new Map(calendarLogs.map((l) => [l.day, l]));

  // Dec 2026 starts on Tuesday (index 2: 일=0, 월=1, 화=2)
  // Render top 2 weeks (days 1..13) cleanly matching Screen 6
  const calendarCells: Array<number | null> = [
    null,
    null,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
  ];

  const neutralTopsCount = items.filter(
    (i) =>
      i.category === '상의' &&
      ['아이보리', '블랙', '베이지', '차콜'].includes(i.color)
  ).length;

  return (
    <div ref={topRef} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6 bg-[#F8F6F1] space-y-4">
      {/* Profile Archive Card */}
      <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-4 shadow-[0_1px_4px_rgba(40,40,40,0.03)]">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="font-editorial text-[10.5px] tracking-[0.16em] text-[#6E5B8E] font-semibold uppercase">
              MY STYLE ARCHIVE
            </p>
            <h1 className="text-[21px] font-bold text-[#282828] tracking-[-0.02em] mt-0.5 mb-2">
              {preferences.name}의 옷장
            </h1>
            <span className="inline-block px-3 py-1 rounded-full bg-[#F7EDFF] border border-[#D4C3EC] text-[11.5px] font-semibold text-[#53436E]">
              {preferences.styles.length > 0 ? preferences.styles.join(' · ') : '클래식 · 미니멀'}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="취향 설정 수정"
            className="w-10 h-10 rounded-full bg-[#F5F1EA] hover:bg-[#EAE5DC] flex items-center justify-center text-[#282828] transition-colors cursor-pointer"
          >
            <Settings className="w-[19px] h-[19px]" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-3 border-t border-[#EAE5DC] pt-3.5 text-center">
          <div className="border-r border-[#EAE5DC]">
            <p className="text-[11px] text-[#78736D] mb-0.5">보유 의류</p>
            <p className="text-[18px] font-bold text-[#282828] tabular-nums">{items.length}벌</p>
          </div>
          <div className="border-r border-[#EAE5DC]">
            <p className="text-[11px] text-[#78736D] mb-0.5">저장한 코디</p>
            <p className="text-[18px] font-bold text-[#282828] tabular-nums">{savedCount}개</p>
          </div>
          <div>
            <p className="text-[11px] text-[#78736D] mb-0.5">이번 달 착용 기록</p>
            <p className="text-[18px] font-bold text-[#282828] tabular-nums">{recordedDays}일</p>
          </div>
        </div>
      </section>

      {/* December 2026 Wear Calendar */}
      <section ref={calendarRef} className="bg-white rounded-[20px] border border-[#EAE5DC] p-4">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="text-[15.5px] font-bold text-[#282828]">2026년 12월 착용 캘린더</h2>
          <button
            type="button"
            onClick={() => onOpenScheduleModal()}
            className="text-[11px] font-semibold text-[#53436E] hover:underline whitespace-nowrap cursor-pointer"
          >
            + 여행·일정 코디 미리 저장
          </button>
        </div>

        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[#78736D] mb-2">
          {WEEKDAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 text-center">
          {calendarCells.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} />;
            const log = logByDay.get(day);
            const isToday = day === 2;

            if (log?.type === 'worn') {
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => onOpenScheduleModal(day)}
                  className={`mx-auto w-[42px] rounded-[10px] p-1 flex flex-col items-center transition-colors cursor-pointer ${
                    isToday
                      ? 'bg-[#F7EDFF] border-[1.5px] border-[#9B8AB8]'
                      : 'bg-[#F7F5F0] border border-[#E6E0D6]'
                  }`}
                >
                  <span
                    className={`text-[10.5px] font-semibold tabular-nums leading-none mb-1 ${
                      isToday ? 'text-[#53436E]' : 'text-[#282828]'
                    }`}
                  >
                    {day}
                  </span>
                  <div className="w-[30px] h-[30px] rounded-[6px] overflow-hidden bg-white">
                    <GarmentImage
                      src={log.previewImage}
                      alt={log.outfitTitle}
                      className="w-full h-full"
                    />
                  </div>
                </button>
              );
            }

            if (log?.type === 'planned') {
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => onOpenScheduleModal(day)}
                  className="mx-auto w-[42px] h-[50px] rounded-[10px] bg-[#FDF0F2] border border-dashed border-[#C88991] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  <span className="text-[11px] font-semibold text-[#84454E] tabular-nums">
                    {day}
                  </span>
                  <span className="text-[10px] font-semibold text-[#84454E]">예정</span>
                </button>
              );
            }

            return (
              <button
                key={day}
                type="button"
                onClick={() => onOpenScheduleModal(day)}
                className="mx-auto w-[40px] h-[42px] rounded-[10px] hover:bg-[#F7F5F0] flex items-start justify-center pt-1.5 text-[11.5px] font-medium text-[#282828] tabular-nums cursor-pointer"
              >
                {day}
              </button>
            );
          })}
        </div>
      </section>

      {/* Wardrobe Analytics Report */}
      <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-4 space-y-3.5">
        <div>
          <h2 className="text-[15.5px] font-bold text-[#282828]">내 옷장 리포트</h2>
          <p className="text-[12px] text-[#78736D] mt-0.5">
            지금까지 기록된 착용 데이터를 바탕으로 정리했어요.
          </p>
        </div>

        {/* Most Worn */}
        <div className="bg-[#F7F5F0] rounded-[14px] p-3.5">
          <p className="text-[12px] font-bold text-[#53436E] mb-2.5">최다 착용 의류</p>
          <div className="grid grid-cols-2 gap-2.5">
            {mostWornItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2 min-w-0">
                <div className="w-10 h-10 rounded-[9px] overflow-hidden bg-white border border-[#EAE5DC] shrink-0">
                  <GarmentImage src={item.image} alt={item.name} className="w-full h-full" />
                </div>
                <span className="text-[11.5px] font-medium text-[#282828] leading-snug line-clamp-2">
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 30+ Days Unworn */}
        <div className="bg-[#FDF0F2] rounded-[14px] p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <p className="text-[12px] font-bold text-[#84454E]">30일 미착용 의류</p>
            <button
              type="button"
              onClick={onRecommendUnworn}
              className="px-3 py-1 rounded-full bg-white border border-[#D8A5AC] text-[11px] font-semibold text-[#84454E] hover:bg-[#FAF4F5] whitespace-nowrap cursor-pointer"
            >
              이 옷으로 새 코디 추천
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {unwornItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2 min-w-0">
                <div className="w-10 h-10 rounded-[9px] overflow-hidden bg-white border border-[#F0D6DA] shrink-0">
                  <GarmentImage src={item.image} alt={item.name} className="w-full h-full" />
                </div>
                <span className="text-[11.5px] font-medium text-[#282828] leading-snug line-clamp-2">
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Color & Style Distribution */}
        <div className="pt-1 space-y-3">
          <p className="text-[13.5px] font-bold text-[#282828]">선호 색상 &amp; 스타일 분포</p>

          <div>
            <div className="flex items-center justify-between text-[11.5px] mb-1.5">
              <span className="text-[#5C5752]">선호 색상 (아이보리 · 블랙 · 네이비 · 브라운)</span>
              <span className="font-bold text-[#282828] tabular-nums">77%</span>
            </div>
            <div className="h-[8px] w-full rounded-full bg-[#EFECE5] overflow-hidden flex">
              <div className="h-full bg-[#9B8AB8]" style={{ width: '34%' }} />
              <div className="h-full bg-[#282828]" style={{ width: '24%' }} />
              <div className="h-full bg-[#43466D]" style={{ width: '20%' }} />
              <div className="h-full bg-[#DED3C6]" style={{ width: '16%' }} />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11.5px] mb-1.5">
              <span className="text-[#5C5752]">
                선호 스타일 ({preferences.styles.length > 0 ? preferences.styles.join(' · ') : '클래식 · 미니멀'})
              </span>
              <span className="font-bold text-[#282828] tabular-nums">84%</span>
            </div>
            <div className="h-[8px] w-full rounded-full bg-[#EFECE5] overflow-hidden flex">
              <div className="h-full bg-[#9B8AB8]" style={{ width: '50%' }} />
              <div className="h-full bg-[#C88991]" style={{ width: '34%' }} />
            </div>
          </div>
        </div>

        {/* Behavioral Insight Tip */}
        <div className="bg-[#F9EFE4] border border-[#EADACA] rounded-[14px] p-3.5 flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-[#856540] shrink-0 mt-0.5" />
          <p className="text-[12px] text-[#4E4237] leading-[1.5]">
            비슷한 무채색 상의가 {Math.max(3, neutralTopsCount)}벌 있어요. 쇼핑 전 내 옷장을 먼저 확인해 보세요.
          </p>
        </div>
      </section>

      {/* Bottom Dual Action Row */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onOpenSettings}
          className="py-3 rounded-full bg-white border border-[#E2DCD2] hover:bg-[#F7F5F0] text-[#282828] text-[13.5px] font-semibold cursor-pointer"
        >
          내 스타일 돌아보기
        </button>
        <button
          type="button"
          onClick={() => onOpenStyling()}
          className="py-3 rounded-full bg-[#53436E] hover:bg-[#46375E] text-white text-[13.5px] font-semibold cursor-pointer"
        >
          새로운 코디 만들기
        </button>
      </div>
    </div>
  );
}
