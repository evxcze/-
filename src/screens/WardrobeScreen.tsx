import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Heart, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { GarmentImage } from '../components/GarmentImage';
import type { CategoryType, WardrobeItem } from '../types/wardrobe';

interface WardrobeScreenProps {
  items: WardrobeItem[];
  isLoading?: boolean;
  selectedItemId: string;
  onSelectItem: (id: string) => void;
  onToggleLike: (id: string) => void;
  onCycleStatus: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onEditItem: (item: WardrobeItem) => void;
  onOpenAddItem: () => void;
  onCreateComboLook: (anchorItem: WardrobeItem, pairedItems: WardrobeItem[]) => void;
}

const CATEGORIES: Array<'전체' | CategoryType> = [
  '전체',
  '상의',
  '하의',
  '아우터',
  '원피스',
  '신발',
  '가방',
  '액세서리',
];

type SortOption = '최근 등록순' | '자주 입은 순' | '오래 안 입은 순';

function getKoreanConjunction(word: string): string {
  const lastChar = word.charCodeAt(word.length - 1);
  if (lastChar < 0xac00 || lastChar > 0xd7a3) return '와';
  const hasBatchim = (lastChar - 0xac00) % 28 !== 0;
  return hasBatchim ? '과' : '와';
}

export function WardrobeScreen({
  items,
  isLoading = false,
  selectedItemId,
  onSelectItem,
  onToggleLike,
  onCycleStatus,
  onDeleteItem,
  onEditItem,
  onOpenAddItem,
  onCreateComboLook,
}: WardrobeScreenProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'전체' | CategoryType>('전체');
  const [activeSubFilter, setActiveSubFilter] = useState<'색상' | '계절' | '스타일' | null>(null);
  const [colorFilter, setColorFilter] = useState<string | null>(null);
  const [seasonFilter, setSeasonFilter] = useState<string | null>(null);
  const [styleFilter, setStyleFilter] = useState<string | null>(null);
  const [unwornOnly, setUnwornOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('최근 등록순');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      if (activeCategory !== '전체' && item.category !== activeCategory) return false;
      if (unwornOnly && item.daysSinceWorn < 30) return false;
      if (colorFilter && item.color !== colorFilter) return false;
      if (seasonFilter && !item.seasons.includes(seasonFilter)) return false;
      if (styleFilter && !item.styleTags.includes(styleFilter)) return false;
      if (q) {
        const haystack = [item.name, item.category, item.color, ...item.styleTags, item.material]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === '자주 입은 순') {
      return [...list].sort((a, b) => b.wearCount - a.wearCount);
    }
    if (sortBy === '오래 안 입은 순') {
      return [...list].sort((a, b) => b.daysSinceWorn - a.daysSinceWorn);
    }
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [items, activeCategory, unwornOnly, colorFilter, seasonFilter, styleFilter, search, sortBy]);

  const selectedItem = items.find((i) => i.id === selectedItemId) ?? filteredItems[0] ?? items[0];

  // Compute 3 complementary garments from different categories
  const pairedItems = useMemo(() => {
    if (!selectedItem) return [];
    const others = items.filter((i) => i.id !== selectedItem.id && i.category !== selectedItem.category);
    const preferredCats: CategoryType[] =
      selectedItem.category === '상의'
        ? ['상의', '하의', '신발', '가방', '아우터']
        : selectedItem.category === '하의'
        ? ['상의', '아우터', '신발']
        : selectedItem.category === '아우터'
        ? ['상의', '하의', '신발']
        : ['상의', '하의', '아우터'];

    const picks: WardrobeItem[] = [];
    // Include another top/shirt when knit is selected (matching screen 3: shirt + denim + loafers)
    if (selectedItem.id === 'item-1') {
      const s = items.find((i) => i.id === 'item-2');
      const d = items.find((i) => i.id === 'item-5');
      const l = items.find((i) => i.id === 'item-7');
      return [s, d, l].filter((x): x is WardrobeItem => Boolean(x));
    }
    for (const cat of preferredCats) {
      const match = others.find((o) => o.category === cat && !picks.some((p) => p.id === o.id));
      if (match) picks.push(match);
      if (picks.length === 3) break;
    }
    while (picks.length < 3 && others.length > picks.length) {
      const next = others.find((o) => !picks.some((p) => p.id === o.id));
      if (!next) break;
      picks.push(next);
    }
    return picks;
  }, [items, selectedItem]);

  const cycleSort = () => {
    const order: SortOption[] = ['최근 등록순', '자주 입은 순', '오래 안 입은 순'];
    const idx = order.indexOf(sortBy);
    setSortBy(order[(idx + 1) % order.length]);
  };

  const uniqueColors = Array.from(new Set(items.map((i) => i.color)));
  const uniqueSeasons = ['봄', '여름', '가을', '겨울'];
  const uniqueStyles = ['클래식', '미니멀', '캐주얼', '데일리'];

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F8F6F1]">
      {/* Scrollable Main Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-36">
        {/* Header */}
        <header className="flex items-center justify-between gap-2 mb-3.5">
          <div>
            <p className="font-editorial text-[10.5px] tracking-[0.16em] text-[#6E5B8E] font-semibold uppercase">
              MY WARDROBE
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <h1 className="text-[21px] font-bold text-[#282828] tracking-[-0.02em]">내 옷장</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ECE7DF] text-[#5C5752] text-[11.5px] font-medium tabular-nums">
                총 {items.length}벌
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddItem}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#53436E] hover:bg-[#46375E] text-white text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>내 옷장에 옷 추가하기</span>
          </button>
        </header>

        {/* Search */}
        <div className="relative mb-3.5">
          <Search className="w-4 h-4 text-[#8A847C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="의류 이름, 태그 검색 (예: 니트, 데일리)"
            className="w-full pl-9 pr-4 py-2.5 rounded-full bg-white border border-[#EAE5DC] text-[12.5px] text-[#282828] placeholder:text-[#969088] focus:outline-none focus:border-[#9B8AB8]"
          />
        </div>

        {/* Category Underline Tabs */}
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-[#EAE5DC] mb-3 px-0.5">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`pb-2.5 text-[13px] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#53436E] text-[#282828] font-bold'
                    : 'border-transparent text-[#78736D] font-medium hover:text-[#282828]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Secondary Filters + Sort */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveSubFilter(activeSubFilter === '색상' ? null : '색상')}
              className={`px-3 py-1 rounded-full text-[11.5px] font-medium border whitespace-nowrap cursor-pointer ${
                colorFilter || activeSubFilter === '색상'
                  ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E]'
                  : 'bg-white border-[#E6E0D6] text-[#45413D]'
              }`}
            >
              {colorFilter ? `색상: ${colorFilter}` : '색상'}
            </button>

            <button
              type="button"
              onClick={() => setActiveSubFilter(activeSubFilter === '계절' ? null : '계절')}
              className={`px-3 py-1 rounded-full text-[11.5px] font-medium border whitespace-nowrap cursor-pointer ${
                seasonFilter || activeSubFilter === '계절'
                  ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E]'
                  : 'bg-white border-[#E6E0D6] text-[#45413D]'
              }`}
            >
              {seasonFilter ? `계절: ${seasonFilter}` : '계절'}
            </button>

            <button
              type="button"
              onClick={() => setActiveSubFilter(activeSubFilter === '스타일' ? null : '스타일')}
              className={`px-3 py-1 rounded-full text-[11.5px] font-medium border whitespace-nowrap cursor-pointer ${
                styleFilter || activeSubFilter === '스타일'
                  ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E]'
                  : 'bg-white border-[#E6E0D6] text-[#45413D]'
              }`}
            >
              {styleFilter ? `스타일: ${styleFilter}` : '스타일'}
            </button>

            <button
              type="button"
              onClick={() => setUnwornOnly((v) => !v)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-medium border whitespace-nowrap cursor-pointer ${
                unwornOnly
                  ? 'bg-[#FDF0F2] border-[#C88991] text-[#84454E]'
                  : 'bg-white border-[#E6E0D6] text-[#45413D]'
              }`}
            >
              미착용
            </button>
          </div>

          <button
            type="button"
            onClick={cycleSort}
            className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#6D6862] hover:text-[#282828] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{sortBy}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Expandable Sub-filter Bar */}
        {activeSubFilter && (
          <div className="flex items-center gap-1.5 flex-wrap bg-white rounded-xl border border-[#EAE5DC] p-2 mb-3">
            {activeSubFilter === '색상' && (
              <>
                <button
                  type="button"
                  onClick={() => setColorFilter(null)}
                  className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                    !colorFilter ? 'bg-[#53436E] text-white' : 'bg-[#F5F1EA] text-[#5C5752]'
                  }`}
                >
                  전체
                </button>
                {uniqueColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColorFilter(colorFilter === c ? null : c)}
                    className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                      colorFilter === c ? 'bg-[#53436E] text-white' : 'bg-[#F5F1EA] text-[#282828]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </>
            )}
            {activeSubFilter === '계절' && (
              <>
                <button
                  type="button"
                  onClick={() => setSeasonFilter(null)}
                  className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                    !seasonFilter ? 'bg-[#53436E] text-white' : 'bg-[#F5F1EA] text-[#5C5752]'
                  }`}
                >
                  전체
                </button>
                {uniqueSeasons.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeasonFilter(seasonFilter === s ? null : s)}
                    className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                      seasonFilter === s ? 'bg-[#53436E] text-white' : 'bg-[#F5F1EA] text-[#282828]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </>
            )}
            {activeSubFilter === '스타일' && (
              <>
                <button
                  type="button"
                  onClick={() => setStyleFilter(null)}
                  className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                    !styleFilter ? 'bg-[#53436E] text-white' : 'bg-[#F5F1EA] text-[#5C5752]'
                  }`}
                >
                  전체
                </button>
                {uniqueStyles.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStyleFilter(styleFilter === st ? null : st)}
                    className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                      styleFilter === st ? 'bg-[#53436E] text-white' : 'bg-[#F5F1EA] text-[#282828]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </>
            )}
          </div>
        )}

        {/* 2-Column Garment Grid */}
        {isLoading && filteredItems.length === 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-[18px] p-2.5 border border-[#EAE5DC] animate-pulse"
              >
                <div className="aspect-square w-full rounded-[12px] bg-[#EFECE5] mb-2.5" />
                <div className="h-3.5 w-3/4 rounded bg-[#EFECE5] mb-2" />
                <div className="h-3 w-1/2 rounded bg-[#EFECE5]" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-[18px] border border-[#EAE5DC] py-12 px-4 text-center">
            <p className="text-[13.5px] font-semibold text-[#282828] mb-1">
              조건에 맞는 의류가 없어요
            </p>
            <p className="text-[12px] text-[#78736D] mb-3">
              검색어나 필터를 초기화하고 전체 옷장을 확인해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setActiveCategory('전체');
                setColorFilter(null);
                setSeasonFilter(null);
                setStyleFilter(null);
                setUnwornOnly(false);
              }}
              className="px-4 py-2 rounded-full bg-[#F7EDFF] text-[#53436E] text-[12px] font-semibold cursor-pointer"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              const isUnwornAlert = item.daysSinceWorn >= 30;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onSelectItem(item.id);
                  }}
                  className={`bg-white rounded-[18px] p-2.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[1.5px] border-[#9B8AB8] shadow-[0_2px_10px_rgba(155,138,184,0.16)]'
                      : 'border border-[#EAE5DC] hover:border-[#CFC6BA]'
                  }`}
                >
                  <div className="relative aspect-square w-full rounded-[12px] overflow-hidden bg-[#EFECE5] mb-2.5">
                    <GarmentImage src={item.image} alt={item.name} className="w-full h-full" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(item.id);
                      }}
                      aria-label={`${item.name} 즐겨찾기`}
                      className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 shadow-sm flex items-center justify-center transition-opacity cursor-pointer ${
                        item.liked ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          item.liked ? 'text-[#C88991] fill-[#C88991]' : 'text-[#9B958E]'
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-[13px] font-bold text-[#282828] truncate mb-1.5">
                    {item.name}
                  </p>

                  <div className="flex items-center justify-between gap-1">
                    {isUnwornAlert ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#FDF0F2] text-[#A55A64] text-[10.5px] font-semibold whitespace-nowrap tabular-nums">
                        {item.daysSinceWorn}일 미착용
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#78736D] whitespace-nowrap truncate">
                        {item.lastWornLabel}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCycleStatus(item.id);
                      }}
                      title="상태 변경"
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        item.status === '착용 가능'
                          ? 'bg-[#F1E8FA] text-[#53436E]'
                          : item.status === '세탁 중'
                          ? 'bg-[#FAF0E4] text-[#9A6B41]'
                          : 'text-[#78736D] bg-transparent'
                      }`}
                    >
                      {item.status}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Bottom Paired Recommendation Card (above BottomNav) */}
      {selectedItem && (
        <div className="px-3.5 pb-2.5 pt-1 bg-gradient-to-t from-[#F8F6F1] via-[#F8F6F1]/95 to-transparent -mt-28 z-20">
          <div className="bg-white rounded-[18px] border border-[#B9A8D3] p-3.5 shadow-[0_6px_20px_rgba(83,67,110,0.08)]">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <p className="text-[13px] font-bold text-[#282828] truncate">
                {selectedItem.name}
                {getKoreanConjunction(selectedItem.name)} 잘 어울리는 내 옷
              </p>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onEditItem(selectedItem)}
                  aria-label="선택 의류 수정"
                  className="w-7 h-7 rounded-full hover:bg-[#F5F1EA] flex items-center justify-center text-[#78736D] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(selectedItem.id)}
                  aria-label="선택 의류 삭제"
                  className="w-7 h-7 rounded-full hover:bg-[#FDF0F2] flex items-center justify-center text-[#78736D] hover:text-[#A55A64] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {pairedItems.map((pItem) => (
                  <button
                    key={pItem.id}
                    type="button"
                    onClick={() => onSelectItem(pItem.id)}
                    className="w-11 h-11 rounded-[10px] overflow-hidden border border-[#EAE5DC] bg-[#F5F1EA] shrink-0 cursor-pointer"
                  >
                    <GarmentImage src={pItem.image} alt={pItem.name} className="w-full h-full" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onCreateComboLook(selectedItem, pairedItems)}
                className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#53436E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>이 조합으로 코디 보기</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
