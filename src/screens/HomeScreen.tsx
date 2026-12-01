import { Bell, Bookmark, ChevronRight, CloudSun, MapPin, Plus, Sun } from 'lucide-react';
import { COMMUNITY_LOOKS } from '../data/mockWardrobe';
import { GarmentImage } from '../components/GarmentImage';
import type { OutfitLook, WardrobeItem } from '../types/wardrobe';

interface HomeScreenProps {
  items: WardrobeItem[];
  outfits: OutfitLook[];
  selectedOccasion: string;
  selectedMood: string;
  location: string;
  onSelectOccasion: (occ: string) => void;
  onSelectMood: (mood: string) => void;
  onToggleSaveOutfit: (outfitId: string) => void;
  onOpenStyling: (outfitId: string) => void;
  onOpenAddItem: () => void;
  onSelectWardrobeItem: (itemId: string) => void;
  onOpenCommunityModal: () => void;
  onNotify: (msg: string) => void;
}

const OCCASIONS = ['등교', '카페', '데이트', '약속', '아르바이트'];
const MOODS = ['편안한', '단정한', '클래식한', '트렌디한', '감성적인'];

export function HomeScreen({
  items,
  outfits,
  selectedOccasion,
  selectedMood,
  location,
  onSelectOccasion,
  onSelectMood,
  onToggleSaveOutfit,
  onOpenStyling,
  onOpenAddItem,
  onSelectWardrobeItem,
  onOpenCommunityModal,
  onNotify,
}: HomeScreenProps) {
  const itemMap = new Map(items.map((item) => [item.id, item]));

  // Match active look based on selected occasion/mood, defaulting to Outfit A
  const primaryLook =
    outfits.find((o) => o.occasion === selectedOccasion || o.mood === selectedMood) ??
    outfits[0];

  const primaryItems = primaryLook.itemIds
    .map((id) => itemMap.get(id))
    .filter((v): v is WardrobeItem => Boolean(v));

  const topTwo = primaryItems.slice(0, 2);
  const bottomThree = primaryItems.slice(2, 5);

  const savedLooks = outfits.filter((o) => o.id !== primaryLook.id).slice(0, 2);
  const frequentItems = [...items].sort((a, b) => b.wearCount - a.wearCount).slice(0, 6);

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6 bg-[#F8F6F1]">
      {/* Header */}
      <header className="flex items-start justify-between mb-3.5 px-0.5">
        <div>
          <p className="font-editorial text-[11px] tracking-[0.18em] text-[#6E5B8E] font-semibold uppercase mb-0.5">
            TODAY&apos;S EDIT
          </p>
          <h1 className="text-[21px] font-bold text-[#282828] tracking-[-0.02em] leading-tight">
            좋은 아침이에요
          </h1>
          <p className="text-[12px] text-[#78736D] mt-0.5">12월 2일 화요일</p>
        </div>
        <button
          type="button"
          onClick={() => onNotify('오늘 오전 서울 마포구 최저 2°C로 니트 레이어드를 추천해요.')}
          aria-label="알림 보기"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#282828] hover:bg-[#EFECE5] transition-colors cursor-pointer"
        >
          <Bell className="w-[19px] h-[19px]" strokeWidth={1.75} />
        </button>
      </header>

      {/* Weather Card */}
      <section className="bg-white rounded-[18px] border border-[#EAE5DC] p-3.5 mb-4 shadow-[0_1px_3px_rgba(40,40,40,0.03)]">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[12px] bg-[#F5F0FA] text-[#53436E] flex items-center justify-center shrink-0">
              <CloudSun className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[13px] font-semibold text-[#282828]">
                <MapPin className="w-3.5 h-3.5 text-[#78736D] shrink-0" />
                <span className="truncate">{location}</span>
              </div>
              <p className="text-[11.5px] text-[#78736D] leading-snug mt-0.5 tabular-nums">
                최고 11°C · 최저 2°C · 강수확률 10%
              </p>
            </div>
          </div>
          <span className="text-[26px] font-bold text-[#282828] tracking-tight tabular-nums shrink-0">
            7°C
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectWardrobeItem('item-4')}
          className="w-full text-left bg-[#FDF0F2] hover:bg-[#FAE4E8] transition-colors rounded-[10px] px-3 py-2 flex items-center gap-2 cursor-pointer"
        >
          <Sun className="w-3.5 h-3.5 text-[#A55A64] shrink-0" strokeWidth={2} />
          <span className="text-[11.5px] font-medium text-[#84454E]">
            추워지기 전에 옷장 속 가을 아우터를 활용해 보세요.
          </span>
        </button>
      </section>

      {/* Occasion & Mood Chips */}
      <section className="space-y-3 mb-4">
        <div>
          <p className="text-[12px] font-medium text-[#78736D] mb-2 px-0.5">오늘의 외출 목적</p>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {OCCASIONS.map((occ) => {
              const active = selectedOccasion === occ;
              return (
                <button
                  key={occ}
                  type="button"
                  onClick={() => onSelectOccasion(occ)}
                  className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                      : 'bg-white border-[#E6E0D6] text-[#282828] hover:bg-[#F7F5F0]'
                  }`}
                >
                  {occ}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[12px] font-medium text-[#78736D] mb-2 px-0.5">원하는 분위기</p>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {MOODS.map((mood) => {
              const active = selectedMood === mood;
              return (
                <button
                  key={mood}
                  type="button"
                  onClick={() => onSelectMood(mood)}
                  className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                      : 'bg-white border-[#E6E0D6] text-[#282828] hover:bg-[#F7F5F0]'
                  }`}
                >
                  {mood}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Today's Featured Outfit Card */}
      <section className="bg-white rounded-[22px] border border-[#EAE5DC] p-4 mb-5 shadow-[0_2px_8px_rgba(40,40,40,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F1E8FA] text-[#53436E] text-[11px] font-semibold">
            보유 의류 100% 활용 · {primaryLook.title}
          </span>
          <button
            type="button"
            onClick={() => {
              onToggleSaveOutfit(primaryLook.id);
              onNotify(
                primaryLook.saved ? '저장을 해제했어요.' : `${primaryLook.title}을(를) 저장했어요.`
              );
            }}
            aria-label="코디 저장"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#53436E] hover:bg-[#F7F5F0] cursor-pointer"
          >
            <Bookmark
              className={`w-[18px] h-[18px] ${primaryLook.saved ? 'fill-[#53436E]' : ''}`}
              strokeWidth={1.8}
            />
          </button>
        </div>

        <div className="bg-[#F7F5F0] rounded-[16px] p-2.5 mb-3.5">
          {/* Top 2 Large Items */}
          <div className="grid grid-cols-2 gap-2.5 mb-2">
            {topTwo.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectWardrobeItem(item.id)}
                className="bg-white rounded-[12px] p-1.5 text-center border border-[#EFEAE0] hover:border-[#9B8AB8] transition-colors cursor-pointer"
              >
                <div className="aspect-square w-full rounded-[9px] overflow-hidden mb-1.5">
                  <GarmentImage src={item.image} alt={item.name} className="w-full h-full" />
                </div>
                <p className="text-[11px] font-medium text-[#282828] truncate px-0.5">
                  {item.name}
                </p>
              </button>
            ))}
          </div>

          {/* Bottom 3 Compact Items */}
          <div className="grid grid-cols-3 gap-2">
            {bottomThree.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectWardrobeItem(item.id)}
                className="bg-white rounded-[11px] p-1.5 text-center border border-[#EFEAE0] hover:border-[#9B8AB8] transition-colors cursor-pointer"
              >
                <div className="aspect-square w-full rounded-[8px] overflow-hidden mb-1">
                  <GarmentImage src={item.image} alt={item.name} className="w-full h-full" />
                </div>
                <p className="text-[10.5px] font-medium text-[#282828] truncate">
                  {item.shortName || item.name}
                </p>
              </button>
            ))}
          </div>
        </div>

        <p className="text-[12.5px] text-[#5C5752] leading-[1.55] mb-3.5 px-0.5">
          아침·저녁 일교차가 큰 7°C 날씨에 셔츠와 케이블 니트 레이어드로 따뜻하고 단정하게 입기 좋아요.
        </p>

        <button
          type="button"
          onClick={() => onOpenStyling(primaryLook.id)}
          className="w-full py-3.5 rounded-full bg-[#53436E] hover:bg-[#46375E] active:scale-[0.99] text-white text-[14px] font-semibold transition-all cursor-pointer"
        >
          오늘의 코디 추천받기
        </button>
      </section>

      {/* Saved Looks */}
      <section className="mb-5">
        <div className="flex items-baseline justify-between mb-2.5 px-0.5">
          <h2 className="text-[15.5px] font-bold text-[#282828]">최근 저장한 코디</h2>
          <span className="font-editorial text-[11px] tracking-[0.14em] text-[#78736D] uppercase">
            SAVED LOOKS
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {savedLooks.map((look) => {
            const lookItems = look.itemIds
              .map((id) => itemMap.get(id))
              .filter((v): v is WardrobeItem => Boolean(v))
              .slice(0, 4);
            return (
              <button
                key={look.id}
                type="button"
                onClick={() => onOpenStyling(look.id)}
                className="bg-white rounded-[16px] border border-[#EAE5DC] p-2.5 text-left hover:border-[#9B8AB8] transition-colors cursor-pointer"
              >
                <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                  {lookItems.map((it) => (
                    <div key={it.id} className="aspect-square rounded-[8px] overflow-hidden bg-[#F5F1EA]">
                      <GarmentImage src={it.image} alt={it.name} className="w-full h-full" />
                    </div>
                  ))}
                </div>
                <p className="text-[12.5px] font-bold text-[#282828] truncate">{look.title}</p>
                <p className="text-[11px] text-[#78736D] mt-0.5 tabular-nums">
                  코디 {look.code} · {look.itemIds.length}개 아이템
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Frequently Worn Items */}
      <section className="mb-4">
        <h2 className="text-[15.5px] font-bold text-[#282828] mb-3 px-0.5">자주 입는 내 의류</h2>
        <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
          {frequentItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectWardrobeItem(item.id)}
              className="flex flex-col items-center w-[66px] shrink-0 group cursor-pointer"
            >
              <div className="w-[58px] h-[58px] rounded-full bg-white border border-[#EAE5DC] group-hover:border-[#9B8AB8] p-1 mb-1.5 overflow-hidden transition-colors">
                <GarmentImage
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full rounded-full"
                />
              </div>
              <span className="text-[11px] text-[#45413D] font-medium truncate w-full text-center">
                {item.shortName || item.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Community Looks Nudge */}
      <button
        type="button"
        onClick={onOpenCommunityModal}
        className="w-full bg-white rounded-[16px] border border-[#EAE5DC] hover:border-[#9B8AB8] p-3.5 mb-3 flex items-center justify-between text-left transition-colors cursor-pointer"
      >
        <div>
          <p className="text-[12.5px] font-bold text-[#282828]">
            다른 사용자들은 이런 조합으로 옷장을 활용했어요.
          </p>
          <p className="text-[11px] text-[#78736D] mt-0.5">공개 동의된 코디만 소개해요</p>
        </div>
        <ChevronRight className="w-4 h-4 text-[#78736D] shrink-0" />
      </button>

      {/* Add Item Warm Peach Card */}
      <section className="bg-[#FAF0E4] rounded-[16px] border border-[#ECDCC9] p-4">
        <p className="text-[12.5px] text-[#4A433C] leading-[1.5] mb-2.5">
          자주 입는 옷 몇 벌부터 등록해도 괜찮아요. 옷을 추가하면 더 다양한 조합을 추천해 드려요.
        </p>
        <button
          type="button"
          onClick={onOpenAddItem}
          className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#53436E] hover:underline cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
          <span>의류 추가</span>
        </button>
      </section>

      {/* Community sample reference unused warning guard */}
      <span className="sr-only">{COMMUNITY_LOOKS.length}</span>
    </div>
  );
}
