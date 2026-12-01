import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, X } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { GarmentImage } from './components/GarmentImage';
import {
  COMMUNITY_LOOKS,
  INITIAL_CALENDAR_LOGS,
  INITIAL_OUTFITS,
  INITIAL_PREFERENCES,
  INITIAL_WARDROBE_ITEMS,
} from './data/mockWardrobe';
import {
  deleteWardrobeItemFromDb,
  fetchWardrobeItems,
  insertWardrobeItem,
  syncCalendarLogToSupabase,
  syncPreferencesToSupabase,
  updateWardrobeFavorite,
  updateWardrobeItemFields,
} from './lib/supabase';
import { AddItemScreen } from './screens/AddItemScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MyPageScreen } from './screens/MyPageScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { StylingEditScreen } from './screens/StylingEditScreen';
import { WardrobeScreen } from './screens/WardrobeScreen';
import type {
  BottomTabId,
  CalendarLog,
  OutfitLook,
  ScreenId,
  UserPreferences,
  WardrobeItem,
  WearStatus,
} from './types/wardrobe';

export default function App() {
  // Navigation State — starts on Screen 1 (Onboarding)
  const [screen, setScreen] = useState<ScreenId>('onboarding');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');
  const [myPageFocus, setMyPageFocus] = useState<'profile' | 'calendar'>('profile');

  // Domain State initialized with realistic 13-item wardrobe & Dec 2026 data
  const [preferences, setPreferences] = useState<UserPreferences>(INITIAL_PREFERENCES);
  const [items, setItems] = useState<WardrobeItem[]>(INITIAL_WARDROBE_ITEMS);
  const [isLoadingWardrobe, setIsLoadingWardrobe] = useState(false);
  const [outfits, setOutfits] = useState<OutfitLook[]>(INITIAL_OUTFITS);
  const [calendarLogs, setCalendarLogs] = useState<CalendarLog[]>(INITIAL_CALENDAR_LOGS);

  // Interactive Screen States
  const [selectedOccasion, setSelectedOccasion] = useState('등교');
  const [selectedMood, setSelectedMood] = useState('클래식한');
  const [selectedWardrobeItemId, setSelectedWardrobeItemId] = useState('item-1');
  const [activeOutfitId, setActiveOutfitId] = useState('outfit-a');
  const [pinnedItemIds, setPinnedItemIds] = useState<string[]>(['item-1']);

  // UI Overlays & Modals
  const [toast, setToast] = useState<string | null>(null);
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [duplicatePreviewItems, setDuplicatePreviewItems] = useState<WardrobeItem[] | null>(null);
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null);
  const [editItemName, setEditItemName] = useState('');
  const [scheduleDay, setScheduleDay] = useState<number | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadWardrobeFromSupabase = useCallback(async () => {
    setIsLoadingWardrobe(true);
    try {
      const result = await fetchWardrobeItems();
      if (result.fromDb && result.items) {
        setItems(result.items);
        if (result.items.length > 0) {
          setSelectedWardrobeItemId((prevId) =>
            result.items!.some((it) => it.id === prevId) ? prevId : result.items![0].id
          );
        }
      }
    } finally {
      setIsLoadingWardrobe(false);
    }
  }, []);

  // Initial SELECT sync on mount & whenever entering Screen 3 (내 옷장) or Screen 6 (마이페이지)
  useEffect(() => {
    void loadWardrobeFromSupabase();
  }, [loadWardrobeFromSupabase]);

  useEffect(() => {
    if (screen === 'wardrobe' || screen === 'mypage') {
      void loadWardrobeFromSupabase();
    }
  }, [screen, loadWardrobeFromSupabase]);

  const navigateTo = (next: ScreenId) => {
    if (screen !== next) {
      setPreviousScreen(screen);
      setScreen(next);
    }
  };

  const handleSelectBottomTab = (tab: BottomTabId) => {
    if (tab === 'home') {
      navigateTo('home');
    } else if (tab === 'wardrobe') {
      navigateTo('wardrobe');
    } else if (tab === 'styling') {
      navigateTo('styling');
    } else if (tab === 'calendar') {
      setMyPageFocus('calendar');
      navigateTo('mypage');
    } else if (tab === 'mypage') {
      setMyPageFocus('profile');
      navigateTo('mypage');
    }
  };

  const activeBottomTab: BottomTabId =
    screen === 'home'
      ? 'home'
      : screen === 'wardrobe'
      ? 'wardrobe'
      : screen === 'styling'
      ? 'styling'
      : myPageFocus === 'calendar'
      ? 'calendar'
      : 'mypage';

  const showBottomNav = screen === 'home' || screen === 'wardrobe' || screen === 'mypage';

  // Handlers
  const handleCompleteOnboarding = () => {
    void syncPreferencesToSupabase(preferences);
    navigateTo('home');
  };

  const handleToggleLike = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;
    const nextFavorite = !target.liked;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, liked: nextFavorite } : item))
    );

    void updateWardrobeFavorite(id, nextFavorite);
  };

  const handleCycleStatus = (id: string) => {
    const order: WearStatus[] = ['착용 가능', '세탁 중', '보관 중'];
    const target = items.find((item) => item.id === id);
    if (!target) return;
    const nextStatus = order[(order.indexOf(target.status) + 1) % order.length];

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    showToast(`${target.name} 상태가 '${nextStatus}'(으)로 변경되었어요.`);
    void updateWardrobeItemFields(id, { status: nextStatus });
  };

  const handleDeleteItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const remaining = items.filter((i) => i.id !== id);
    setItems(remaining);
    if (remaining.length > 0) {
      setSelectedWardrobeItemId(remaining[0].id);
    }
    showToast(`${target.name}을(를) 옷장에서 삭제했어요.`);
    void deleteWardrobeItemFromDb(id);
  };

  const handleOpenEditModal = (item: WardrobeItem) => {
    setEditingItem(item);
    setEditItemName(item.name);
  };

  const handleSaveEditedItem = () => {
    if (!editingItem) return;
    const trimmed = editItemName.trim();
    if (trimmed) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === editingItem.id ? { ...it, name: trimmed, shortName: trimmed } : it
        )
      );
      void updateWardrobeItemFields(editingItem.id, { name: trimmed });
      showToast('의류 이름이 수정되었어요.');
    }
    setEditingItem(null);
  };

  const handleSaveNewItem = async (newItem: WardrobeItem, keepOpen: boolean) => {
    const res = await insertWardrobeItem(newItem);
    const savedItem = res.synced && res.item ? res.item : newItem;

    setItems((prev) => [savedItem, ...prev]);
    setSelectedWardrobeItemId(savedItem.id);
    showToast(`${savedItem.name}이(가) 내 옷장에 저장되었어요.`);

    if (!keepOpen) {
      navigateTo('wardrobe');
    }
  };

  const handleToggleSaveOutfit = (outfitId: string) => {
    setOutfits((prev) =>
      prev.map((o) => (o.id === outfitId ? { ...o, saved: !o.saved } : o))
    );
  };

  const handleCreateComboLook = (anchor: WardrobeItem, paired: WardrobeItem[]) => {
    const comboIds = [anchor.id, ...paired.map((p) => p.id)];
    // Fill up to 5 items if available
    const extra = items.find((i) => !comboIds.includes(i.id) && i.category === '가방');
    if (extra && comboIds.length < 5) comboIds.push(extra.id);

    const customLook: OutfitLook = {
      id: 'outfit-custom',
      code: 'CUSTOM',
      title: `${anchor.shortName || anchor.name} 맞춤 조합`,
      tabLabel: '내 옷 맞춤 조합',
      occasion: selectedOccasion,
      mood: selectedMood,
      tempBadge: `7°C 맑음 · ${selectedOccasion} · ${selectedMood}`,
      description: `${anchor.name}을(를) 중심으로 내 옷장 속 잘 어울리는 아이템들을 조합한 데일리 스타일링이에요.`,
      itemIds: comboIds,
      saved: false,
    };

    setOutfits((prev) => {
      const exists = prev.some((o) => o.id === 'outfit-custom');
      return exists
        ? prev.map((o) => (o.id === 'outfit-custom' ? customLook : o))
        : [customLook, ...prev];
    });
    setPinnedItemIds([anchor.id]);
    setActiveOutfitId('outfit-custom');
    navigateTo('styling');
  };

  const handleRecommendUnworn = () => {
    const unworn = items.filter((i) => i.daysSinceWorn >= 30);
    const trench = unworn[0] ?? items.find((i) => i.id === 'item-4');
    const muffler = unworn[1] ?? items.find((i) => i.id === 'item-11');
    const top = items.find((i) => i.id === 'item-1') ?? items[0];
    const bottom = items.find((i) => i.id === 'item-5') ?? items[1];
    const shoes = items.find((i) => i.id === 'item-7') ?? items[2];

    const comboIds = [trench?.id, top?.id, bottom?.id, shoes?.id, muffler?.id].filter(
      (v): v is string => Boolean(v)
    );
    const uniqueIds = Array.from(new Set(comboIds));

    const unwornLook: OutfitLook = {
      id: 'outfit-unworn',
      code: 'CUSTOM',
      title: '미착용 아우터 리바이벌룩',
      tabLabel: '미착용 의류 활용',
      occasion: '약속',
      mood: '클래식한',
      tempBadge: '7°C 맑음 · 미착용 의류 활용',
      description:
        '30일 이상 옷장에 보관 중이던 베이지 트렌치코트와 버건디 머플러를 따뜻한 니트와 함께 산뜻하게 매치했어요.',
      itemIds: uniqueIds,
      saved: false,
    };

    setOutfits((prev) => {
      const exists = prev.some((o) => o.id === 'outfit-unworn');
      return exists
        ? prev.map((o) => (o.id === 'outfit-unworn' ? unwornLook : o))
        : [unwornLook, ...prev];
    });
    if (trench) setPinnedItemIds([trench.id]);
    setActiveOutfitId('outfit-unworn');
    navigateTo('styling');
  };

  const handleTogglePinItem = (itemId: string) => {
    setPinnedItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSwapSingleItem = (outfitId: string, oldItemId: string) => {
    const oldItem = items.find((i) => i.id === oldItemId);
    const targetOutfit = outfits.find((o) => o.id === outfitId);
    if (!oldItem || !targetOutfit) return;

    const candidates = items.filter(
      (i) =>
        i.id !== oldItemId &&
        !targetOutfit.itemIds.includes(i.id) &&
        i.category === oldItem.category
    );
    const fallbackCandidates =
      candidates.length > 0
        ? candidates
        : items.filter((i) => i.id !== oldItemId && !targetOutfit.itemIds.includes(i.id));

    if (fallbackCandidates.length === 0) {
      showToast('교체할 수 있는 다른 의류가 없어요.');
      return;
    }

    const replacement = fallbackCandidates[Math.floor(Math.random() * fallbackCandidates.length)];
    setOutfits((prev) =>
      prev.map((o) =>
        o.id === outfitId
          ? {
              ...o,
              itemIds: o.itemIds.map((id) => (id === oldItemId ? replacement.id : id)),
            }
          : o
      )
    );
    showToast(`'${oldItem.name}'을(를) '${replacement.name}'(으)로 바꿨어요.`);
  };

  const handleReRecommendKeepingPinned = (outfitId: string) => {
    const target = outfits.find((o) => o.id === outfitId);
    if (!target) return;

    const newIds = target.itemIds.map((id) => {
      if (pinnedItemIds.includes(id)) return id;
      const curr = items.find((i) => i.id === id);
      const pool = items.filter(
        (i) =>
          i.id !== id &&
          !pinnedItemIds.includes(i.id) &&
          (curr ? i.category === curr.category : true)
      );
      if (pool.length === 0) return id;
      return pool[Math.floor(Math.random() * pool.length)].id;
    });

    const deduped = Array.from(new Set(newIds));
    setOutfits((prev) =>
      prev.map((o) => (o.id === outfitId ? { ...o, itemIds: deduped } : o))
    );
    showToast('고정된 아이템을 유지하고 새로운 조합을 추천했어요.');
  };

  const handleNextMoodOutfit = () => {
    const idx = outfits.findIndex((o) => o.id === activeOutfitId);
    const next = outfits[(idx + 1) % outfits.length];
    setActiveOutfitId(next.id);
  };

  const handleWearToday = (outfit: OutfitLook) => {
    const previewItem =
      items.find((i) => outfit.itemIds.includes(i.id) && i.category === '상의') ??
      items.find((i) => outfit.itemIds.includes(i.id)) ??
      items[0];

    const todayLog: CalendarLog = {
      day: 2,
      type: 'worn',
      outfitId: outfit.id,
      outfitTitle: outfit.title,
      previewImage: previewItem.image,
    };

    setCalendarLogs((prev) => {
      const withoutToday = prev.filter((l) => l.day !== 2);
      return [...withoutToday, todayLog];
    });

    // Update wear counts
    setItems((prev) =>
      prev.map((it) =>
        outfit.itemIds.includes(it.id)
          ? {
              ...it,
              wearCount: it.wearCount + 1,
              lastWornLabel: '오늘 착용',
              daysSinceWorn: 0,
            }
          : it
      )
    );

    void syncCalendarLogToSupabase(todayLog);
    setMyPageFocus('calendar');
    navigateTo('mypage');
    showToast(`'${outfit.title}'이(가) 12월 2일 착용 캘린더에 기록되었어요!`);
  };

  const handleAssignSchedule = (day: number, outfit: OutfitLook) => {
    const previewItem =
      items.find((i) => outfit.itemIds.includes(i.id)) ?? items[0];
    const log: CalendarLog = {
      day,
      type: day <= 2 ? 'worn' : 'planned',
      outfitId: outfit.id,
      outfitTitle: outfit.title,
      previewImage: previewItem.image,
    };
    setCalendarLogs((prev) => [...prev.filter((l) => l.day !== day), log]);
    void syncCalendarLogToSupabase(log);
    setShowScheduleModal(false);
    showToast(`12월 ${day}일 일정에 '${outfit.title}'을(를) 저장했어요.`);
  };

  return (
    <div className="min-h-screen w-full bg-[#EFECE5] flex items-center justify-center sm:py-5 sm:px-4">
      {/* Centered 390px Smartphone Frame */}
      <div className="relative w-full max-w-[390px] h-[100dvh] sm:h-[844px] sm:max-h-[92vh] bg-[#F8F6F1] sm:rounded-[38px] sm:border-[6px] sm:border-[#282828] sm:shadow-[0_24px_64px_rgba(40,40,40,0.18)] overflow-hidden flex flex-col">
        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className="absolute top-3 left-4 right-4 z-50 bg-[#282828] text-white px-3.5 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-[12px] font-medium"
          >
            <CheckCircle2 className="w-4 h-4 text-[#C5B4DF] shrink-0" />
            <span className="leading-snug flex-1">{toast}</span>
          </div>
        )}

        {/* Active Screen */}
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {screen === 'onboarding' && (
            <OnboardingScreen
              preferences={preferences}
              onUpdatePreferences={setPreferences}
              onComplete={handleCompleteOnboarding}
              onNotify={showToast}
            />
          )}

          {screen === 'home' && (
            <HomeScreen
              items={items}
              outfits={outfits}
              selectedOccasion={selectedOccasion}
              selectedMood={selectedMood}
              location={preferences.location}
              onSelectOccasion={setSelectedOccasion}
              onSelectMood={setSelectedMood}
              onToggleSaveOutfit={handleToggleSaveOutfit}
              onOpenStyling={(outfitId) => {
                setActiveOutfitId(outfitId);
                navigateTo('styling');
              }}
              onOpenAddItem={() => navigateTo('add-item')}
              onSelectWardrobeItem={(itemId) => {
                setSelectedWardrobeItemId(itemId);
                navigateTo('wardrobe');
              }}
              onOpenCommunityModal={() => setShowCommunityModal(true)}
              onNotify={showToast}
            />
          )}

          {screen === 'wardrobe' && (
            <WardrobeScreen
              items={items}
              isLoading={isLoadingWardrobe}
              selectedItemId={selectedWardrobeItemId}
              onSelectItem={setSelectedWardrobeItemId}
              onToggleLike={handleToggleLike}
              onCycleStatus={handleCycleStatus}
              onDeleteItem={handleDeleteItem}
              onEditItem={handleOpenEditModal}
              onOpenAddItem={() => navigateTo('add-item')}
              onCreateComboLook={handleCreateComboLook}
            />
          )}

          {screen === 'add-item' && (
            <AddItemScreen
              existingItems={items}
              onClose={() =>
                navigateTo(previousScreen === 'add-item' ? 'wardrobe' : previousScreen)
              }
              onSaveItem={handleSaveNewItem}
              onInspectDuplicate={(dups) => setDuplicatePreviewItems(dups)}
            />
          )}

          {screen === 'styling' && (
            <StylingEditScreen
              items={items}
              outfits={outfits}
              activeOutfitId={activeOutfitId}
              pinnedItemIds={pinnedItemIds}
              onBack={() =>
                navigateTo(previousScreen === 'styling' ? 'home' : previousScreen)
              }
              onSelectOutfit={setActiveOutfitId}
              onTogglePinItem={handleTogglePinItem}
              onSwapSingleItem={handleSwapSingleItem}
              onReRecommendKeepingPinned={handleReRecommendKeepingPinned}
              onNextMoodOutfit={handleNextMoodOutfit}
              onToggleSaveOutfit={handleToggleSaveOutfit}
              onWearToday={handleWearToday}
              onNotify={showToast}
            />
          )}

          {screen === 'mypage' && (
            <MyPageScreen
              items={items}
              outfits={outfits}
              calendarLogs={calendarLogs}
              preferences={preferences}
              focusSection={myPageFocus}
              onOpenSettings={() => navigateTo('onboarding')}
              onOpenStyling={(id) => {
                if (id) setActiveOutfitId(id);
                navigateTo('styling');
              }}
              onRecommendUnworn={handleRecommendUnworn}
              onOpenScheduleModal={(day) => {
                setScheduleDay(day ?? 6);
                setShowScheduleModal(true);
              }}
            />
          )}
        </main>

        {/* Bottom 5-Tab Navigation Bar (hidden on Onboarding, Add Item, Styling Edit) */}
        {showBottomNav && (
          <BottomNav activeTab={activeBottomTab} onSelectTab={handleSelectBottomTab} />
        )}

        {/* Modal: Community Looks */}
        {showCommunityModal && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end">
            <div className="w-full bg-[#F8F6F1] rounded-t-[26px] p-5 border-t border-[#EAE5DC] max-h-[80%] overflow-y-auto">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-editorial text-[10.5px] tracking-[0.16em] text-[#6E5B8E] font-semibold uppercase">
                    COMMUNITY ARCHIVE
                  </p>
                  <h3 className="text-[16px] font-bold text-[#282828]">
                    비슷한 옷장의 인기 조합
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCommunityModal(false)}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#5C5752] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                {COMMUNITY_LOOKS.map((look) => (
                  <div
                    key={look.id}
                    className="bg-white rounded-[16px] border border-[#EAE5DC] p-3.5"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11.5px] font-medium text-[#78736D]">{look.user}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#F7EDFF] text-[#53436E] text-[10.5px] font-semibold">
                        {look.matchRate}
                      </span>
                    </div>
                    <p className="text-[13.5px] font-bold text-[#282828] mb-2.5">{look.title}</p>
                    <div className="grid grid-cols-3 gap-2">
                      {look.items.map((src, i) => (
                        <div
                          key={i}
                          className="aspect-square rounded-[10px] overflow-hidden bg-[#F5F1EA]"
                        >
                          <GarmentImage src={src} alt={look.title} className="w-full h-full" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Modal: Duplicate Check */}
        {duplicatePreviewItems && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-5">
            <div className="w-full bg-white rounded-[22px] p-4 border border-[#EAE5DC] shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[15px] font-bold text-[#282828]">옷장 속 비슷한 의류</h3>
                <button
                  type="button"
                  onClick={() => setDuplicatePreviewItems(null)}
                  className="w-7 h-7 rounded-full hover:bg-[#F5F1EA] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5 mb-4">
                {duplicatePreviewItems.map((dup) => (
                  <div
                    key={dup.id}
                    className="flex items-center gap-3 p-2.5 rounded-[14px] bg-[#F8F6F1] border border-[#EAE5DC]"
                  >
                    <div className="w-14 h-14 rounded-[10px] overflow-hidden shrink-0">
                      <GarmentImage src={dup.image} alt={dup.name} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#282828] truncate">{dup.name}</p>
                      <p className="text-[11.5px] text-[#78736D]">
                        {dup.category} · {dup.color} · {dup.lastWornLabel}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDuplicatePreviewItems(null)}
                className="w-full py-2.5 rounded-full bg-[#53436E] text-white text-[13px] font-semibold cursor-pointer"
              >
                확인했어요
              </button>
            </div>
          </div>
        )}

        {/* Modal: Quick Edit Wardrobe Item */}
        {editingItem && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-5">
            <div className="w-full bg-white rounded-[22px] p-4 border border-[#EAE5DC] shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[15px] font-bold text-[#282828]">의류 이름 수정</h3>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="w-7 h-7 rounded-full hover:bg-[#F5F1EA] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={editItemName}
                onChange={(e) => setEditItemName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F7F5F0] border border-[#E6E0D6] text-[13.5px] mb-3.5 focus:outline-none focus:border-[#9B8AB8]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="py-2.5 rounded-full bg-[#F5F1EA] text-[#5C5752] text-[13px] font-semibold cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditedItem}
                  className="py-2.5 rounded-full bg-[#53436E] text-white text-[13px] font-semibold cursor-pointer"
                >
                  저장하기
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Schedule / View Calendar Day */}
        {showScheduleModal && scheduleDay !== null && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end">
            <div className="w-full bg-[#F8F6F1] rounded-t-[26px] p-5 border-t border-[#EAE5DC]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#53436E]" />
                  <h3 className="text-[15.5px] font-bold text-[#282828]">
                    2026년 12월 {scheduleDay}일 코디 {scheduleDay <= 2 ? '기록' : '예정 저장'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 mb-3">
                {outfits.slice(0, 3).map((look) => (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => handleAssignSchedule(scheduleDay, look)}
                    className="w-full bg-white rounded-[14px] border border-[#EAE5DC] hover:border-[#9B8AB8] p-3 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-[#282828]">{look.title}</p>
                      <p className="text-[11px] text-[#78736D]">
                        {look.occasion} · {look.mood}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F7EDFF] text-[#53436E] text-[11px] font-semibold">
                      선택
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
