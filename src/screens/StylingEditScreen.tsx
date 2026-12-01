import { ArrowLeft, ArrowLeftRight, Bookmark, ChevronRight, Pin, RotateCw, Share2 } from 'lucide-react';
import { GarmentImage } from '../components/GarmentImage';
import type { OutfitLook, WardrobeItem } from '../types/wardrobe';

interface StylingEditScreenProps {
  items: WardrobeItem[];
  outfits: OutfitLook[];
  activeOutfitId: string;
  pinnedItemIds: string[];
  onBack: () => void;
  onSelectOutfit: (outfitId: string) => void;
  onTogglePinItem: (itemId: string) => void;
  onSwapSingleItem: (outfitId: string, oldItemId: string) => void;
  onReRecommendKeepingPinned: (outfitId: string) => void;
  onNextMoodOutfit: () => void;
  onToggleSaveOutfit: (outfitId: string) => void;
  onWearToday: (outfit: OutfitLook) => void;
  onNotify: (msg: string) => void;
}

export function StylingEditScreen({
  items,
  outfits,
  activeOutfitId,
  pinnedItemIds,
  onBack,
  onSelectOutfit,
  onTogglePinItem,
  onSwapSingleItem,
  onReRecommendKeepingPinned,
  onNextMoodOutfit,
  onToggleSaveOutfit,
  onWearToday,
  onNotify,
}: StylingEditScreenProps) {
  const itemMap = new Map(items.map((item) => [item.id, item]));
  const activeOutfit = outfits.find((o) => o.id === activeOutfitId) ?? outfits[0];

  const outfitItems = activeOutfit.itemIds
    .map((id) => itemMap.get(id))
    .filter((v): v is WardrobeItem => Boolean(v));

  const topItems = outfitItems.length === 5 ? outfitItems.slice(0, 2) : outfitItems.slice(0, 2);
  const bottomItems = outfitItems.length === 5 ? outfitItems.slice(2, 5) : outfitItems.slice(2);

  const handleShare = () => {
    const names = outfitItems.map((i) => i.name).join(', ');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(`[오늘뭐입지] ${activeOutfit.title}: ${names}`).catch(() => {});
    }
    onNotify(`${activeOutfit.title} 코디 조합이 클립보드에 복사되었어요.`);
  };

  return (
    <div className="flex flex-col h-full bg-[#F8F6F1]">
      {/* Top Bar */}
      <header className="shrink-0 flex items-center justify-between px-4 py-3 bg-[#F8F6F1]">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 rounded-full bg-white border border-[#EAE5DC] flex items-center justify-center text-[#282828] hover:bg-[#F5F1EA] cursor-pointer"
        >
          <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.85} />
        </button>

        <div className="flex flex-col items-center">
          <p className="font-editorial text-[11px] tracking-[0.18em] text-[#6E5B8E] font-semibold uppercase mb-1">
            STYLING EDIT
          </p>
          <span className="px-3 py-0.5 rounded-full bg-white border border-[#EAE5DC] text-[11px] font-medium text-[#5C5752] whitespace-nowrap">
            {activeOutfit.tempBadge}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onToggleSaveOutfit(activeOutfit.id);
              onNotify(
                activeOutfit.saved
                  ? '코디 저장을 해제했어요.'
                  : `${activeOutfit.title}이(가) 저장되었어요.`
              );
            }}
            aria-label="코디 저장"
            className="w-9 h-9 rounded-full hover:bg-[#EAE5DC]/60 flex items-center justify-center text-[#282828] cursor-pointer"
          >
            <Bookmark
              className={`w-[18px] h-[18px] ${activeOutfit.saved ? 'fill-[#53436E] text-[#53436E]' : ''}`}
              strokeWidth={1.8}
            />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="코디 공유"
            className="w-9 h-9 rounded-full hover:bg-[#EAE5DC]/60 flex items-center justify-center text-[#282828] cursor-pointer"
          >
            <Share2 className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* Outfit Switcher Tabs */}
      <div className="shrink-0 flex items-center gap-2 overflow-x-auto no-scrollbar px-4 pb-3">
        {outfits.map((outfit) => {
          const active = outfit.id === activeOutfit.id;
          return (
            <button
              key={outfit.id}
              type="button"
              onClick={() => onSelectOutfit(outfit.id)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-bold'
                  : 'bg-white border-[#E6E0D6] text-[#5C5752] hover:bg-[#F7F5F0]'
              }`}
            >
              {outfit.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-4">
        {/* Main Styling Canvas Card */}
        <section className="bg-white rounded-[22px] border border-[#EAE5DC] p-4 shadow-[0_2px_8px_rgba(40,40,40,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[12px] font-bold text-[#53436E]">보유 의류 100% 활용</span>
            <span className="text-[12px] font-medium text-[#78736D] tabular-nums">
              {outfitItems.length}개 아이템
            </span>
          </div>

          <div className="bg-[#F7F5F0] rounded-[16px] p-2.5 mb-3">
            {/* Top 2 */}
            <div className="grid grid-cols-2 gap-2.5 mb-2">
              {topItems.map((item) => {
                const pinned = pinnedItemIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => onTogglePinItem(item.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') onTogglePinItem(item.id);
                    }}
                    className={`relative bg-white rounded-[13px] p-1.5 text-center transition-all cursor-pointer ${
                      pinned
                        ? 'border-[1.5px] border-[#9B8AB8] ring-1 ring-[#9B8AB8]/20'
                        : 'border border-[#EFEAE0] hover:border-[#CFC6BA]'
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-[9px] overflow-hidden mb-1.5">
                      <GarmentImage src={item.image} alt={item.name} className="w-full h-full" />
                      {pinned ? (
                        <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#F1E8FA]/95 border border-[#C8B7DF] text-[10px] font-bold text-[#53436E] shadow-xs">
                          <Pin className="w-2.5 h-2.5 fill-[#53436E]" />
                          <span>고정됨</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSwapSingleItem(activeOutfit.id, item.id);
                          }}
                          aria-label={`${item.name} 다른 옷으로 바꾸기`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/95 shadow-sm flex items-center justify-center text-[#5C5752] hover:text-[#53436E] cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-[#282828] truncate">
                      {item.name}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Bottom 2 or 3 */}
            <div
              className={`grid gap-2 ${
                bottomItems.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
              }`}
            >
              {bottomItems.map((item) => {
                const pinned = pinnedItemIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => onTogglePinItem(item.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') onTogglePinItem(item.id);
                    }}
                    className={`relative bg-white rounded-[12px] p-1.5 text-center transition-all cursor-pointer ${
                      pinned
                        ? 'border-[1.5px] border-[#9B8AB8]'
                        : 'border border-[#EFEAE0] hover:border-[#CFC6BA]'
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-[8px] overflow-hidden mb-1">
                      <GarmentImage src={item.image} alt={item.name} className="w-full h-full" />
                      {pinned ? (
                        <span className="absolute top-1 right-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#F1E8FA]/95 border border-[#C8B7DF] text-[9px] font-bold text-[#53436E]">
                          <Pin className="w-2.5 h-2.5 fill-[#53436E]" />
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSwapSingleItem(activeOutfit.id, item.id);
                          }}
                          aria-label={`${item.name} 다른 옷으로 바꾸기`}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/95 shadow-sm flex items-center justify-center text-[#5C5752] hover:text-[#53436E] cursor-pointer"
                        >
                          <ArrowLeftRight className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-[10.5px] font-medium text-[#282828] truncate">
                      {item.shortName || item.name}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11.5px] text-[#78736D] text-center mb-3">
            마음에 들지 않는 아이템은 터치해 자유롭게 바꿔보세요.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onReRecommendKeepingPinned(activeOutfit.id)}
              className="py-2.5 px-2 rounded-full bg-[#F7EDFF] border border-[#C5B4DF] text-[#53436E] text-[12px] font-semibold flex items-center justify-center gap-1 hover:bg-[#EFE2FA] transition-colors cursor-pointer"
            >
              <Pin className="w-3.5 h-3.5" />
              <span>고정 유지하고 재추천</span>
            </button>
            <button
              type="button"
              onClick={onNextMoodOutfit}
              className="py-2.5 px-2 rounded-full bg-white border border-[#E6E0D6] text-[#282828] text-[12px] font-semibold flex items-center justify-center gap-1 hover:bg-[#F7F5F0] transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>다른 분위기 재추천</span>
            </button>
          </div>
        </section>

        {/* Editorial Look Description Card */}
        <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-4">
          <h2 className="text-[16px] font-bold text-[#282828] mb-1.5">{activeOutfit.title}</h2>
          <p className="text-[12.5px] text-[#5C5752] leading-[1.55]">{activeOutfit.description}</p>
        </section>

        {/* Used Wardrobe Items List */}
        <section>
          <h3 className="text-[13px] font-bold text-[#282828] mb-2.5 px-0.5">활용한 내 의류</h3>
          <div className="flex flex-wrap gap-2">
            {outfitItems.map((item) => {
              const pinned = pinnedItemIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTogglePinItem(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-medium border transition-colors cursor-pointer ${
                    pinned
                      ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                      : 'bg-white border-[#E6E0D6] text-[#282828] hover:bg-[#F7F5F0]'
                  }`}
                >
                  <span>{item.name}</span>
                  {pinned ? (
                    <Pin className="w-3.5 h-3.5 fill-[#53436E]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#8A847C]" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Dual CTA Footer */}
      <div className="shrink-0 bg-[#F8F6F1]/95 backdrop-blur-sm border-t border-[#EAE5DC] px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onNextMoodOutfit}
          className="px-5 py-3.5 rounded-full bg-white border border-[#E2DCD2] hover:bg-[#F7F5F0] text-[#282828] text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          다른 코디 보기
        </button>

        <button
          type="button"
          onClick={() => onWearToday(activeOutfit)}
          className="flex-1 py-2 px-4 rounded-full bg-[#53436E] hover:bg-[#46375E] active:scale-[0.99] text-white flex flex-col items-center justify-center transition-all cursor-pointer"
        >
          <span className="text-[14px] font-semibold leading-tight">오늘 이 코디 입을래요</span>
          <span className="text-[10px] text-white/80 leading-tight mt-0.5">
            착용 캘린더에 자동 기록
          </span>
        </button>
      </div>
    </div>
  );
}
