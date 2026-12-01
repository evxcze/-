import { useState } from 'react';
import { Check, LocateFixed, Sparkles, Sun } from 'lucide-react';
import { COLOR_OPTIONS, STYLE_OPTIONS } from '../data/mockWardrobe';
import type { UserPreferences } from '../types/wardrobe';

interface OnboardingScreenProps {
  preferences: UserPreferences;
  onUpdatePreferences: (next: UserPreferences) => void;
  onComplete: () => void;
  onNotify: (msg: string) => void;
}

const FREQUENT_CATEGORIES = ['니트', '셔츠', '데님', '슬랙스', '코트', '스커트'];
const MAIN_OCCASIONS = ['등교', '아르바이트', '데이트', '약속', '여행', '일상'];

export function OnboardingScreen({
  preferences,
  onUpdatePreferences,
  onComplete,
  onNotify,
}: OnboardingScreenProps) {
  const [regionInput, setRegionInput] = useState(
    preferences.location === '서울 마포구' ? '' : preferences.location
  );
  const [locationGranted, setLocationGranted] = useState(false);

  const toggleArrayItem = (field: 'styles' | 'colors' | 'categories' | 'occasions', value: string) => {
    const current = preferences[field];
    const exists = current.includes(value);
    const updated = exists ? current.filter((v) => v !== value) : [...current, value];
    onUpdatePreferences({
      ...preferences,
      [field]: updated,
    });
  };

  const handleRequestLocation = () => {
    setLocationGranted(true);
    onUpdatePreferences({
      ...preferences,
      location: '서울 마포구',
    });
    setRegionInput('서울 마포구');
    onNotify('서울 마포구 (7°C · 맑음) 날씨 연동이 완료되었어요.');
  };

  const handleRegionChange = (val: string) => {
    setRegionInput(val);
    onUpdatePreferences({
      ...preferences,
      location: val.trim() || '서울 마포구',
    });
  };

  const completionRatio = Math.min(
    92,
    42 +
      preferences.styles.length * 8 +
      preferences.colors.length * 4 +
      preferences.occasions.length * 4
  );

  const styleSummary =
    preferences.styles.length > 0 ? preferences.styles.join(' · ') : '나만의 취향';

  return (
    <div className="flex flex-col h-full bg-[#F8F6F1]">
      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-6">
        {/* Top Progress & Skip */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex-1 h-[4px] rounded-full bg-[#E5E0D7] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#9B8AB8] transition-all duration-300"
              style={{ width: `${completionRatio}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="text-[12.5px] font-medium text-[#6D6862] hover:text-[#282828] py-1 px-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            건너뛰기
          </button>
        </div>

        {/* Editorial Title */}
        <div className="mb-5">
          <p className="font-editorial text-[26px] tracking-[0.06em] text-[#282828] leading-none mb-2.5">
            WHAT TO WEAR
          </p>
          <h1 className="text-[21px] font-bold text-[#282828] leading-[1.34] tracking-[-0.02em] mb-2">
            옷장 속에서 발견하는
            <br />
            새로운 나의 스타일
          </h1>
          <p className="text-[12.5px] text-[#6D6862] leading-[1.5]">
            매일 아침 무엇을 입을지 고민되나요? 옷장 속 익숙한 옷으로 새로운 스타일을 발견해 보세요.
          </p>
        </div>

        {/* Card 1: Preferred Style Flat-Lays */}
        <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-4 mb-4">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-[14.5px] font-bold text-[#282828]">
              평소 끌리는 스타일을 골라보세요
            </h2>
            <span className="text-[11px] font-medium text-[#8C867E]">복수 선택</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {STYLE_OPTIONS.map((style) => {
              const selected = preferences.styles.includes(style.id);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => toggleArrayItem('styles', style.id)}
                  className={`relative text-left rounded-[14px] p-1.5 transition-all cursor-pointer border ${
                    selected
                      ? 'bg-[#F7EDFF] border-[#9B8AB8] ring-1 ring-[#9B8AB8]/40'
                      : 'bg-[#F7F5F0] border-[#EAE5DC] hover:border-[#D4CBC0]'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full rounded-[10px] overflow-hidden bg-[#ECE7DD] mb-1.5">
                    <img
                      src={style.image}
                      alt={style.label}
                      className="w-full h-full object-cover"
                    />
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 w-[22px] h-[22px] rounded-full bg-[#53436E] text-white flex items-center justify-center shadow-sm">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[12.5px] px-1 pb-0.5 ${
                      selected ? 'font-bold text-[#53436E]' : 'font-semibold text-[#282828]'
                    }`}
                  >
                    {style.label}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 2: Colors, Clothing Types, Occasions */}
        <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-4 mb-4 space-y-5">
          {/* Preferred Colors */}
          <div>
            <h2 className="text-[14px] font-bold text-[#282828] mb-2.5">선호하는 색상</h2>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => {
                const selected = preferences.colors.includes(c.label);
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => toggleArrayItem('colors', c.label)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E]'
                        : 'bg-white border-[#E6E0D6] text-[#282828] hover:bg-[#F8F6F1]'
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

          {/* Frequent Clothing Types */}
          <div>
            <h2 className="text-[14px] font-bold text-[#282828] mb-2.5">자주 입는 의류 유형</h2>
            <div className="flex flex-wrap gap-2">
              {FREQUENT_CATEGORIES.map((cat) => {
                const selected = preferences.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleArrayItem('categories', cat)}
                    className={`px-4 py-2 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E]'
                        : 'bg-white border-[#E6E0D6] text-[#282828] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Occasions */}
          <div>
            <h2 className="text-[14px] font-bold text-[#282828] mb-2.5">주요 외출 목적</h2>
            <div className="flex flex-wrap gap-2">
              {MAIN_OCCASIONS.map((occ) => {
                const selected = preferences.occasions.includes(occ);
                return (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => toggleArrayItem('occasions', occ)}
                    className={`px-4 py-2 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#F7EDFF] border-[#9B8AB8] text-[#53436E]'
                        : 'bg-white border-[#E6E0D6] text-[#282828] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    {occ}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Card 3: Weather & Location */}
        <section className="bg-white rounded-[20px] border border-[#EAE5DC] p-4 mb-5">
          <div className="flex items-center gap-2 mb-3">
            <Sun className="w-4 h-4 text-[#53436E]" strokeWidth={2} />
            <p className="text-[13px] font-semibold text-[#282828]">
              오늘 날씨에 맞는 코디를 추천해 드려요.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestLocation}
            className="w-full py-2.5 px-4 rounded-full bg-[#DED3C6] hover:bg-[#D4C7B8] text-[#282828] text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors mb-2.5 cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" strokeWidth={1.9} />
            <span>{locationGranted ? '위치 설정 완료 (서울 마포구 · 7°C)' : '위치 권한 허용하기'}</span>
          </button>
          <input
            type="text"
            value={regionInput}
            onChange={(e) => handleRegionChange(e.target.value)}
            placeholder="권한 없이 지역 직접 입력 (예: 서울 마포구)"
            className="w-full px-4 py-2.5 rounded-full bg-[#F7F5F0] border border-[#E6E0D6] text-[12.5px] text-[#282828] placeholder:text-[#948E86] focus:outline-none focus:border-[#9B8AB8]"
          />
        </section>

        {/* Dynamic Style Profile Summary */}
        <div className="flex flex-col items-center text-center mb-2">
          <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F7EDFF] border border-[#C8B7DF] text-[12.5px] font-semibold text-[#53436E] mb-2">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>나의 스타일 프로필: {styleSummary}</span>
          </div>
          <p className="text-[11px] text-[#78736D]">
            선택한 취향은 언제든 마이페이지에서 수정할 수 있어요.
          </p>
        </div>
      </div>

      {/* Bottom Sticky CTA */}
      <div className="shrink-0 bg-[#F8F6F1]/95 backdrop-blur-sm border-t border-[#EAE5DC] px-5 py-3.5">
        <button
          type="button"
          onClick={onComplete}
          className="w-full py-3.5 rounded-full bg-[#53436E] hover:bg-[#46375E] active:scale-[0.99] text-white text-[14.5px] font-semibold transition-all shadow-sm cursor-pointer"
        >
          나만의 스타일 찾기
        </button>
      </div>
    </div>
  );
}
