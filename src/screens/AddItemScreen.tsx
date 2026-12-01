import { useMemo, useRef, useState } from 'react';
import { Camera, ChevronDown, ChevronUp, Copy, Image as ImageIcon, SlidersHorizontal, Sparkles, Wand2, X } from 'lucide-react';
import { ADD_ITEM_COLORS } from '../data/mockWardrobe';
import { GarmentImage } from '../components/GarmentImage';
import type { CategoryType, WardrobeItem } from '../types/wardrobe';

interface AddItemScreenProps {
  existingItems: WardrobeItem[];
  onClose: () => void;
  onSaveItem: (item: WardrobeItem, keepOpen: boolean) => Promise<void> | void;
  onInspectDuplicate: (duplicates: WardrobeItem[]) => void;
}

const CATEGORIES: CategoryType[] = ['상의', '하의', '아우터', '원피스', '신발', '가방', '액세서리'];
const SEASONS = ['봄', '여름', '가을', '겨울'];
const STYLE_TAGS = ['클래식', '미니멀', '캐주얼', '데일리'];
const MATERIALS = ['얇음', '보통', '두꺼움 · 울'];

const SAMPLE_PRESETS = [
  {
    name: '네이비 울 코트',
    category: '아우터' as CategoryType,
    color: '네이비',
    colorHex: '#383A5E',
    image: '/assets/garments/navy_wool_coat.png',
    seasons: ['가을', '겨울'],
    styleTags: ['클래식', '미니멀'],
    material: '두꺼움 · 울',
  },
  {
    name: '크림 캐시미어 가디건',
    category: '상의' as CategoryType,
    color: '아이보리',
    colorHex: '#F3EFE4',
    image: '/assets/garments/ivory_cable_knit.png',
    seasons: ['봄', '가을', '겨울'],
    styleTags: ['클래식', '미니멀'],
    material: '두꺼움 · 울',
  },
  {
    name: '카멜 트렌치 코트',
    category: '아우터' as CategoryType,
    color: '베이지',
    colorHex: '#DDD3C4',
    image: '/assets/garments/beige_trench_coat.png',
    seasons: ['봄', '가을'],
    styleTags: ['클래식', '데일리'],
    material: '보통',
  },
];

export function AddItemScreen({
  existingItems,
  onClose,
  onSaveItem,
  onInspectDuplicate,
}: AddItemScreenProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [quickBatchMode, setQuickBatchMode] = useState(false);
  const [bgRemoved, setBgRemoved] = useState(true);
  const [presetIdx, setPresetIdx] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const [image, setImage] = useState('/assets/garments/navy_wool_coat.png');
  const [name, setName] = useState('네이비 울 코트');
  const [category, setCategory] = useState<CategoryType>('아우터');
  const [color, setColor] = useState('네이비');
  const [seasons, setSeasons] = useState<string[]>(['가을', '겨울']);
  const [styleTags, setStyleTags] = useState<string[]>(['클래식', '미니멀']);
  const [material, setMaterial] = useState('두꺼움 · 울');

  const [showOptional, setShowOptional] = useState(false);
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');

  const duplicates = useMemo(
    () =>
      existingItems.filter(
        (item) => item.category === category && item.color === color
      ),
    [existingItems, category, color]
  );

  const toggleMulti = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
        setBgRemoved(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const cycleSamplePreset = () => {
    const nextIdx = (presetIdx + 1) % SAMPLE_PRESETS.length;
    const next = SAMPLE_PRESETS[nextIdx];
    setPresetIdx(nextIdx);
    setImage(next.image);
    setName(next.name);
    setCategory(next.category);
    setColor(next.color);
    setSeasons(next.seasons);
    setStyleTags(next.styleTags);
    setMaterial(next.material);
  };

  const handleSubmit = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const colorObj = ADD_ITEM_COLORS.find((c) => c.label === color);
      const newItem: WardrobeItem = {
        id: `item-${Date.now()}`,
        name: name.trim() || `${color} ${category}`,
        shortName: name.trim() || `${color} ${category}`,
        category,
        color,
        colorHex: colorObj?.hex ?? '#383A5E',
        seasons: seasons.length > 0 ? seasons : ['가을', '겨울'],
        styleTags: styleTags.length > 0 ? styleTags : ['클래식'],
        material,
        image,
        lastWornLabel: '오늘 등록됨',
        daysSinceWorn: 0,
        status: '착용 가능',
        liked: false,
        wearCount: 0,
        brand: brand.trim() || undefined,
        price: price.trim() || undefined,
        purchaseDate: purchaseDate.trim() || undefined,
        createdAt: Date.now(),
      };
      await onSaveItem(newItem, quickBatchMode);
      if (quickBatchMode) {
        setName('');
        setBrand('');
        setPrice('');
        setPurchaseDate('');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F8F6F1]">
      {/* Top Bar */}
      <header className="shrink-0 flex items-center justify-between px-4 py-3 bg-[#F8F6F1] border-b border-[#EAE5DC]">
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="w-9 h-9 rounded-full hover:bg-[#EAE5DC]/60 flex items-center justify-center text-[#282828] cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.9} />
        </button>

        <h1 className="text-[15.5px] font-bold text-[#282828]">의류 등록</h1>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#6D6862] whitespace-nowrap">
            연속 빠른 등록
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={quickBatchMode}
            onClick={() => setQuickBatchMode((v) => !v)}
            className={`w-10 h-[22px] rounded-full p-0.5 transition-colors cursor-pointer ${
              quickBatchMode ? 'bg-[#53436E]' : 'bg-[#DEDAD2]'
            }`}
          >
            <span
              className={`block w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-transform ${
                quickBatchMode ? 'translate-x-[18px]' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFilePick}
        />

        {/* Photo Card */}
        <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-3.5">
          <div className="relative aspect-[4/3.6] w-full rounded-[14px] overflow-hidden bg-[#ECE7DD] mb-3">
            <GarmentImage
              src={image}
              alt={name || '등록할 의류'}
              className={`w-full h-full transition-all ${bgRemoved ? 'brightness-[1.01]' : 'contrast-95 saturate-90'}`}
            />
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 shadow-sm text-[11px] font-semibold text-[#53436E]">
              <Wand2 className="w-3 h-3" />
              <span>{bgRemoved ? '배경 자동 제거됨' : '원본 사진'}</span>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 mb-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[10px] bg-[#F7F5F0] hover:bg-[#EFECE5] text-[#282828] text-[11px] font-medium cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#5C5752]" />
              <span>카메라 촬영</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[10px] bg-[#F7F5F0] hover:bg-[#EFECE5] text-[#282828] text-[11px] font-medium cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-[#5C5752]" />
              <span>앨범 선택</span>
            </button>
            <button
              type="button"
              onClick={() => setBgRemoved((v) => !v)}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[10px] text-[11px] font-medium cursor-pointer ${
                !bgRemoved ? 'bg-[#F7EDFF] text-[#53436E]' : 'bg-[#F7F5F0] hover:bg-[#EFECE5] text-[#282828]'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-[#5C5752]" />
              <span>원본 사용</span>
            </button>
            <button
              type="button"
              onClick={cycleSamplePreset}
              className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[10px] bg-[#F7F5F0] hover:bg-[#EFECE5] text-[#282828] text-[11px] font-medium cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#5C5752]" />
              <span>직접 수정</span>
            </button>
          </div>

          {/* AI Auto-Tag Notice */}
          <div className="rounded-[12px] bg-[#F4EDFB] border border-[#D8C8ED] px-3 py-2.5 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#53436E] shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-[#3F3454] leading-[1.45]">
              사진을 보고 &apos;<span className="font-bold">{category} · {color}</span>&apos;로 자동 제안했어요. 탭해서 수정할 수 있어요.
            </p>
          </div>
        </section>

        {/* Duplicate Warning Banner */}
        {duplicates.length > 0 && (
          <section className="rounded-[16px] bg-[#FAF0E4] border border-[#EBD8C3] p-3.5 flex items-start gap-2.5">
            <Copy className="w-4 h-4 text-[#9A6B41] shrink-0 mt-0.5" />
            <div className="text-[12px] text-[#4E4237] leading-[1.5]">
              <p>
                비슷한 {color} {category}가 옷장에 이미 있어요. 같은 옷인지 확인해 보세요.
              </p>
              <button
                type="button"
                onClick={() => onInspectDuplicate(duplicates)}
                className="font-semibold text-[#53436E] underline mt-1 cursor-pointer"
              >
                기존 옷 확인
              </button>
            </div>
          </section>
        )}

        {/* Classification Form Card */}
        <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-4 space-y-4">
          <p className="text-[12px] text-[#78736D]">
            자주 입는 옷 몇 벌부터 등록해도 괜찮아요.
          </p>

          <div>
            <label htmlFor="item-name-input" className="block text-[12.5px] font-bold text-[#282828] mb-1.5">
              의류 이름
            </label>
            <input
              id="item-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 네이비 울 코트"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F5F0] border border-[#E6E0D6] text-[13.5px] font-medium text-[#282828] focus:outline-none focus:border-[#9B8AB8]"
            />
          </div>

          <div>
            <p className="text-[12.5px] font-bold text-[#282828] mb-2">카테고리</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                        : 'bg-white border-[#E6E0D6] text-[#282828]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[12.5px] font-bold text-[#282828] mb-2">색상</p>
            <div className="flex flex-wrap gap-2">
              {ADD_ITEM_COLORS.map((c) => {
                const active = color === c.label;
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setColor(c.label)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                        : 'bg-white border-[#E6E0D6] text-[#282828]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[12.5px] font-bold text-[#282828] mb-2">계절</p>
            <div className="flex flex-wrap gap-2">
              {SEASONS.map((s) => {
                const active = seasons.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleMulti(seasons, setSeasons, s)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                        : 'bg-white border-[#E6E0D6] text-[#282828]'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[12.5px] font-bold text-[#282828] mb-2">스타일 태그</p>
            <div className="flex flex-wrap gap-2">
              {STYLE_TAGS.map((st) => {
                const active = styleTags.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleMulti(styleTags, setStyleTags, st)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                        : 'bg-white border-[#E6E0D6] text-[#282828]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[12.5px] font-bold text-[#282828] mb-2">소재 · 두께</p>
            <div className="flex flex-wrap gap-2">
              {MATERIALS.map((mat) => {
                const active = material === mat;
                return (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => setMaterial(mat)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E] font-semibold'
                        : 'bg-white border-[#E6E0D6] text-[#282828]'
                    }`}
                  >
                    {mat}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Optional Metadata Accordion */}
        <section className="bg-white rounded-[16px] border border-[#EAE5DC] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowOptional((v) => !v)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <span className="text-[12px] text-[#6D6862] leading-snug">
              선택 정보 더 입력하기 (브랜드 · 구매가(원) · 구매일 — 나중에 입력해도 괜찮아요)
            </span>
            {showOptional ? (
              <ChevronUp className="w-4 h-4 text-[#6D6862] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#6D6862] shrink-0" />
            )}
          </button>

          {showOptional && (
            <div className="px-4 pb-4 pt-1 space-y-2.5 border-t border-[#EAE5DC]">
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="브랜드 (예: 타임, 아페쎄)"
                className="w-full px-3 py-2 rounded-[10px] bg-[#F7F5F0] border border-[#E6E0D6] text-[12.5px]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="구매가 (원)"
                  className="w-full px-3 py-2 rounded-[10px] bg-[#F7F5F0] border border-[#E6E0D6] text-[12.5px]"
                />
                <input
                  type="text"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  placeholder="구매일 (예: 2026-10)"
                  className="w-full px-3 py-2 rounded-[10px] bg-[#F7F5F0] border border-[#E6E0D6] text-[12.5px]"
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Bottom Sticky Save CTA */}
      <div className="shrink-0 bg-[#F8F6F1]/95 backdrop-blur-sm border-t border-[#EAE5DC] px-4 py-3.5">
        <button
          type="button"
          disabled={isSaving}
          onClick={handleSubmit}
          className="w-full py-3.5 rounded-full bg-[#53436E] hover:bg-[#46375E] disabled:opacity-70 active:scale-[0.99] text-white text-[14.5px] font-semibold transition-all cursor-pointer"
        >
          {isSaving ? '옷장에 저장하는 중...' : '내 옷장에 저장하기'}
        </button>
      </div>
    </div>
  );
}
