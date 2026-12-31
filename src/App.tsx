import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import {
  DEMO_ACTIVITY_EVENTS,
  DEMO_CODECHEF_STATS,
  DEMO_CODEFORCES_STATS,
  DEMO_CONTACT,
  DEMO_CREDLY_CREDENTIALS,
  DEMO_DSA_TOPICS,
  DEMO_GFG_STATS,
  DEMO_HACKERRANK_STATS,
  DEMO_LEETCODE_STATS,
  DEMO_PLATFORM_BADGES,
  DEMO_PLATFORM_PROFILES,
  DEMO_PROJECTS,
  DEMO_USER_PROFILE,
} from './data/mock/portfolioData';
import { computeCombinedSolved } from './core/stats/combined';
import { calculateStreakEngine } from './core/streak/engine';
import {
  fetchFreshLiveSnapshot,
  fetchStaticSnapshot,
  formatSyncLabel,
  readCachedSnapshot,
  type LiveSnapshot,
} from './core/adapters/liveSync';
import { HeroSection } from './components/hero/HeroSection';
import {
  CollapsibleSidebar,
  MobileNavDrawer,
  TopNavBar,
  type SidebarSectionId,
} from './components/navigation/NavigationSystem';
import { DashboardHeader } from './components/dashboard/DashboardHeader';
import { FeaturedRow } from './components/dashboard/FeaturedRow';
import { ExperienceAndAchievementsRow } from './components/dashboard/ExperienceAndAchievementsRow';
import { ProfileCard } from './components/profile/ProfileCard';
import { ContributionHeatmap } from './components/heatmap/ContributionHeatmap';
import {
  DsaTopicAnalysisCard,
  QuestionDistributionCard,
} from './components/stats/AnalyticsCards';
import { PracticeHistoryPage } from './components/stats/PracticeHistoryPage';
import {
  CertificationsPreviewSection,
  CredlySection,
} from './components/credentials/CredentialsSection';
import { ProjectsSection } from './components/projects/ProjectsSection';
import { ResumeSection } from './components/resume/ResumeSection';
import { ContactSection, HelpSection } from './components/contact/ContactAndHelp';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { useAuth } from './core/auth/AuthContext';
import type { PracticeHistoryItem } from './core/types';

export default function App() {
  const { isOwner, ownerLogin, expiresAt, startLogin, logout, requireOwnerAuth } = useAuth();
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const heroWrapRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollIdRef = useRef<string | null>(null);
  const portfolioScrollYRef = useRef<number>(0);
  const navLockUntilRef = useRef<number>(0);
  const navScrollIntentRef = useRef<{ mode: 'top' | 'below'; expiresAt: number } | null>(null);
  const [atTop, setAtTop] = useState(true);
  const [activeTopId, setActiveTopId] = useState<string>('home');
  const [activeView, setActiveView] = useState<SidebarSectionId>('portfolio');
  const [activeSidebarId, setActiveSidebarId] = useState<SidebarSectionId>('portfolio');
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [streakHistoryOpen, setStreakHistoryOpen] = useState(false);
  const [mobileStreakOpen, setMobileStreakOpen] = useState(false);
  const [mobileAnalyticsOpen, setMobileAnalyticsOpen] = useState(false);
  const [rightCardHeight, setRightCardHeight] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<LiveSnapshot | null>(() => readCachedSnapshot());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [selectedCertIdsState, setSelectedCertIdsState] = useState<string[] | null>(() => {
    try {
      const raw = window.localStorage.getItem('ujjawal_portfolio_selected_certs_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : null;
    } catch {
      return null;
    }
  });
  const [featuredCertId, setFeaturedCertId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem('ujjawal_portfolio_featured_cert_v1');
    } catch {
      return null;
    }
  });
  const [featuredProjectId, setFeaturedProjectId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem('ujjawal_portfolio_featured_project_v1');
    } catch {
      return null;
    }
  });
  const [hiddenProjectIdsState, setHiddenProjectIdsState] = useState<string[]>([]);
  const [venueOverrides, setVenueOverrides] = useState<Record<string, 'home' | 'college'>>({});
  const [sheetDateOverrides, setSheetDateOverrides] = useState<Record<string, string>>({});

  // Always land at the Hero section (top of page) on fresh open or reload
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.history.replaceState(
      { view: 'portfolio' },
      '',
      window.location.pathname + window.location.search
    );
    navScrollIntentRef.current = null;
    pendingScrollIdRef.current = null;
    setActiveView('portfolio');
    setActiveTopId('home');
    setActiveSidebarId('portfolio');
    setAtTop(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    const onPopState = (event: PopStateEvent) => {
      const nextView = (event.state?.view as SidebarSectionId | undefined) || 'portfolio';
      setMobileMenuOpen(false);
      setStreakHistoryOpen(false);
      setMobileStreakOpen(false);
      navLockUntilRef.current = 0;
      navScrollIntentRef.current = null;
      pendingScrollIdRef.current = null;
      setActiveView(nextView);
      setActiveSidebarId(nextView);
      setActiveTopId('home');
      if (nextView === 'portfolio') {
        const restoreY = portfolioScrollYRef.current;
        setAtTop(restoreY <= 24);
        requestAnimationFrame(() => {
          window.scrollTo({ top: restoreY, behavior: 'instant' as ScrollBehavior });
        });
      } else {
        setAtTop(false);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const mergePracticeHistoryItems = (
    previous: PracticeHistoryItem[] = [],
    fresh: PracticeHistoryItem[] = []
  ): PracticeHistoryItem[] => {
    const byId = new Map<string, PracticeHistoryItem>();
    for (const item of previous) {
      if (item && item.id) byId.set(item.id, item);
    }
    for (const item of fresh) {
      if (!item || !item.id) continue;
      const prev = byId.get(item.id);
      if (!prev) {
        byId.set(item.id, item);
        continue;
      }
      const prevTs = Date.parse(prev.submittedAt) || 0;
      const nextTs = Date.parse(item.submittedAt) || 0;
      const useFreshTime = !item.timeUnknown && (prev.timeUnknown || nextTs >= prevTs);
      byId.set(item.id, {
        ...prev,
        ...item,
        submittedAt: useFreshTime ? item.submittedAt : prev.submittedAt,
        timeUnknown: useFreshTime ? item.timeUnknown : prev.timeUnknown && item.timeUnknown,
        submissions: Math.max(prev.submissions ?? 0, item.submissions ?? 0) || 1,
        topics: item.topics && item.topics.length > 0 ? item.topics : prev.topics,
        venue: prev.venue === 'college' ? 'college' : item.venue ?? prev.venue,
        category: item.category ?? prev.category,
      });
    }
    return Array.from(byId.values()).sort(
      (a, b) => (Date.parse(b.submittedAt) || 0) - (Date.parse(a.submittedAt) || 0)
    );
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const live = await fetchFreshLiveSnapshot(true);
      if (live) {
        setSnapshot((prev) => ({
          ...live,
          practiceHistory: mergePracticeHistoryItems(
            prev?.practiceHistory,
            live.practiceHistory
          ),
        }));
      } else {
        const fallback = await fetchStaticSnapshot();
        if (fallback) {
          setSnapshot(fallback);
          setSyncError('Live sync unavailable — showing last saved snapshot.');
        } else {
          setSyncError('Could not load platform stats.');
        }
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Load verified real snapshot instantly on reload, then refresh live from /api/live-sync
  useEffect(() => {
    let active = true;
    void (async () => {
      const staticData = await fetchStaticSnapshot();
      if (active && staticData) setSnapshot(staticData);
      setIsSyncing(true);
      try {
        const liveData = await fetchFreshLiveSnapshot();
        if (active && liveData) {
          setSnapshot((prev) => ({
            ...liveData,
            practiceHistory: mergePracticeHistoryItems(
              staticData?.practiceHistory ?? prev?.practiceHistory,
              liveData.practiceHistory
            ),
          }));
          setSyncError(null);
        } else if (active && !staticData) {
          setSyncError('Could not load platform stats.');
        }
      } finally {
        if (active) setIsSyncing(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Derive active data from live snapshot (falling back safely to DEMO only if unavailable)
  const leetcodeStats = snapshot?.leetcode ?? DEMO_LEETCODE_STATS;
  const gfgStats = snapshot?.geeksforgeeks ?? DEMO_GFG_STATS;
  const hackerrankStats = snapshot?.hackerrank ?? DEMO_HACKERRANK_STATS;
  const codechefStats = snapshot?.codechef ?? DEMO_CODECHEF_STATS;
  const codeforcesStats = snapshot?.codeforces ?? DEMO_CODEFORCES_STATS;
  const dsaTopics =
    snapshot?.topics && snapshot.topics.length > 0 ? snapshot.topics : DEMO_DSA_TOPICS;
  const platformBadges =
    snapshot?.badges && snapshot.badges.length > 0
      ? snapshot.badges
      : DEMO_PLATFORM_BADGES;
  const credlyCredentials =
    snapshot?.credentials && snapshot.credentials.length > 0
      ? snapshot.credentials
      : DEMO_CREDLY_CREDENTIALS;
  const projects =
    snapshot?.projects && snapshot.projects.length > 0 ? snapshot.projects : DEMO_PROJECTS;
  const activityEvents =
    snapshot?.activities && snapshot.activities.length > 0
      ? snapshot.activities
      : DEMO_ACTIVITY_EVENTS;

  const activePlatforms = useMemo(() => {
    const gh = snapshot?.github;
    return DEMO_PLATFORM_PROFILES.map((p) => {
      if (p.id === 'github' && gh) {
        return {
          ...p,
          metrics: [
            { label: 'Public Repos', value: gh.publicRepos },
            { label: 'Stars', value: gh.stars },
            { label: 'Followers', value: gh.followers },
          ],
        };
      }
      if (p.id === 'leetcode' && snapshot?.leetcode) {
        return {
          ...p,
          solvedCount: snapshot.leetcode.solved,
          rating: snapshot.leetcode.contestRating,
          metrics: [
            { label: 'Solved', value: snapshot.leetcode.solved },
            {
              label: 'Easy / Med / Hard',
              value: `${snapshot.leetcode.easy} / ${snapshot.leetcode.medium} / ${snapshot.leetcode.hard}`,
            },
            { label: 'Ranking', value: `#${snapshot.leetcode.globalRanking.toLocaleString()}` },
          ],
        };
      }
      if (p.id === 'geeksforgeeks' && snapshot?.geeksforgeeks) {
        return {
          ...p,
          solvedCount: snapshot.geeksforgeeks.solved,
          metrics: [
            { label: 'Solved', value: snapshot.geeksforgeeks.solved },
            { label: 'Coding Score', value: snapshot.geeksforgeeks.codingScore },
            ...(snapshot.geeksforgeeks.instituteRank
              ? [{ label: 'Institute Rank', value: `#${snapshot.geeksforgeeks.instituteRank}` }]
              : []),
          ],
        };
      }
      if (p.id === 'hackerrank' && snapshot?.hackerrank) {
        return {
          ...p,
          solvedCount: snapshot.hackerrank.solved,
          metrics: [
            { label: 'Problems', value: snapshot.hackerrank.solved },
            { label: 'Badges', value: snapshot.hackerrank.badgesCount },
          ],
        };
      }
      if (p.id === 'codechef' && snapshot?.codechef) {
        return {
          ...p,
          solvedCount: snapshot.codechef.problemsSolved,
          rating: snapshot.codechef.rating,
          maxRating: snapshot.codechef.maxRating,
          stars: snapshot.codechef.stars,
          contestsAttended: snapshot.codechef.contestsAttended,
          metrics: [
            { label: 'Rating', value: snapshot.codechef.rating },
            { label: 'Stars', value: `${snapshot.codechef.stars}★` },
            { label: 'Contests', value: snapshot.codechef.contestsAttended },
          ],
        };
      }
      if (p.id === 'codeforces' && snapshot?.codeforces) {
        return {
          ...p,
          solvedCount: snapshot.codeforces.problemsSolved,
          rating: snapshot.codeforces.rating,
          maxRating: snapshot.codeforces.maxRating,
          rankLabel: snapshot.codeforces.rank,
          contestsAttended: snapshot.codeforces.contestsAttended,
          metrics: [
            { label: 'Rating', value: snapshot.codeforces.rating },
            { label: 'Rank', value: snapshot.codeforces.rank },
            { label: 'Solved', value: snapshot.codeforces.problemsSolved },
          ],
        };
      }
      return p;
    });
  }, [snapshot]);

  // Single source of truth: Combined Solved = LeetCode + GFG ONLY
  const combinedSolved = useMemo(
    () =>
      computeCombinedSolved({
        leetcodeSolved: leetcodeStats.solved,
        gfgSolved: gfgStats.solved,
        hackerrankSolved: hackerrankStats.solved,
        codechefSolved: codechefStats.problemsSolved,
        codeforcesSolved: codeforcesStats.problemsSolved,
      }),
    [
      leetcodeStats.solved,
      gfgStats.solved,
      hackerrankStats.solved,
      codechefStats.problemsSolved,
      codeforcesStats.problemsSolved,
    ]
  );

  // Single source of truth: Streak, longest streak, heatmap, hidden streak history (IST)
  const streak = useMemo(
    () =>
      calculateStreakEngine(activityEvents, {
        timeZone: 'Asia/Kolkata',
      }),
    [activityEvents]
  );

  // Build contest ranks strictly from platforms where you have actually attended a contest
  const platformRanks = useMemo(() => {
    const entries: Array<{
      platformId: 'geeksforgeeks' | 'codechef' | 'leetcode' | 'codeforces' | 'hackerrank';
      platform: string;
      rankLabel: string;
      numericRank?: number;
    }> = [];
    if (codechefStats.contestsAttended > 0 && codechefStats.globalRank > 0) {
      entries.push({
        platformId: 'codechef',
        platform: 'CodeChef',
        rankLabel: `#${codechefStats.globalRank.toLocaleString()}`,
        numericRank: codechefStats.globalRank,
      });
    }
    if ((leetcodeStats.contestsAttended ?? 0) > 0 && leetcodeStats.globalRanking > 0) {
      entries.push({
        platformId: 'leetcode',
        platform: 'LeetCode',
        rankLabel: `#${leetcodeStats.globalRanking.toLocaleString()}`,
        numericRank: leetcodeStats.globalRanking,
      });
    }
    if (codeforcesStats.contestsAttended > 0 && codeforcesStats.bestRank) {
      entries.push({
        platformId: 'codeforces',
        platform: 'Codeforces',
        rankLabel: `#${codeforcesStats.bestRank.toLocaleString()}`,
        numericRank: codeforcesStats.bestRank,
      });
    }
    return entries;
  }, [
    codechefStats.contestsAttended,
    codechefStats.globalRank,
    leetcodeStats.contestsAttended,
    leetcodeStats.globalRanking,
    codeforcesStats.contestsAttended,
    codeforcesStats.bestRank,
  ]);

  const highestRank = useMemo(() => {
    const numeric = platformRanks.filter((r) => typeof r.numericRank === 'number');
    if (numeric.length === 0) return platformRanks[0] ?? null;
    return numeric.reduce((best, cur) =>
      (cur.numericRank ?? Infinity) < (best.numericRank ?? Infinity) ? cur : best
    );
  }, [platformRanks]);

  const totalContestsAttended =
    codechefStats.contestsAttended +
    (leetcodeStats.contestsAttended ?? 0) +
    codeforcesStats.contestsAttended;
  const syncStatusLabel = formatSyncLabel(snapshot, isSyncing);

  const selectedCertIds = useMemo(() => {
    if (selectedCertIdsState !== null) return new Set(selectedCertIdsState);
    return new Set(credlyCredentials.filter((c) => c.isRecent).map((c) => c.id));
  }, [selectedCertIdsState, credlyCredentials]);

  const selectedCredentials = useMemo(
    () => credlyCredentials.filter((c) => selectedCertIds.has(c.id)),
    [credlyCredentials, selectedCertIds]
  );

  // Load globally curated Owner selections from /api/featured so every visitor sees the same picks
  useEffect(() => {
    let active = true;
    fetch('/api/featured', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            selectedCertIds?: string[];
            featuredCertId?: string | null;
            featuredProjectId?: string | null;
            hiddenProjectIds?: string[];
            venueOverrides?: Record<string, unknown>;
            sheetDateOverrides?: Record<string, unknown>;
          } | null
        ) => {
          if (!active || !data) return;
          if (Array.isArray(data.selectedCertIds)) {
            setSelectedCertIdsState(data.selectedCertIds);
          }
          if (typeof data.featuredCertId === 'string' || data.featuredCertId === null) {
            setFeaturedCertId(data.featuredCertId);
          }
          if (typeof data.featuredProjectId === 'string' || data.featuredProjectId === null) {
            setFeaturedProjectId(data.featuredProjectId);
          }
          if (Array.isArray(data.hiddenProjectIds)) {
            setHiddenProjectIdsState(data.hiddenProjectIds);
          }
          if (data.venueOverrides && typeof data.venueOverrides === 'object' && !Array.isArray(data.venueOverrides)) {
            const cleanVenues: Record<string, 'home' | 'college'> = {};
            for (const [k, v] of Object.entries(data.venueOverrides)) {
              if (v === 'home' || v === 'college') cleanVenues[k] = v;
            }
            setVenueOverrides(cleanVenues);
          }
          if (data.sheetDateOverrides && typeof data.sheetDateOverrides === 'object' && !Array.isArray(data.sheetDateOverrides)) {
            const cleanDates: Record<string, string> = {};
            for (const [k, v] of Object.entries(data.sheetDateOverrides)) {
              if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) cleanDates[k] = v;
            }
            setSheetDateOverrides(cleanDates);
          }
        }
      )
      .catch(() => {
        // Keep current fallback state silently if endpoint is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const persistFeaturedPatch = async (patch: {
    selectedCertIds?: string[];
    featuredCertId?: string | null;
    featuredProjectId?: string | null;
    hiddenProjectIds?: string[];
    venueOverrides?: Record<string, 'home' | 'college'>;
    sheetDateOverrides?: Record<string, string>;
  }) => {
    try {
      const res = await fetch('/api/featured', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.status === 401) {
        requireOwnerAuth();
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        setSyncError(err?.error || 'Could not save Owner selection.');
      }
    } catch {
      setSyncError('Could not save Owner selection.');
    }
  };

  const handleToggleSelectCert = (id: string) => {
    if (!isOwner) return;
    const base =
      selectedCertIdsState !== null
        ? selectedCertIdsState
        : credlyCredentials.filter((c) => c.isRecent).map((c) => c.id);
    const next = base.includes(id) ? base.filter((x) => x !== id) : [...base, id];
    setSelectedCertIdsState(next);
    void persistFeaturedPatch({ selectedCertIds: next });
  };

  const handleFeatureCert = (id: string) => {
    if (!isOwner) return;
    setFeaturedCertId(id);
    void persistFeaturedPatch({ featuredCertId: id });
  };

  const handleFeatureProject = (id: string) => {
    if (!isOwner) return;
    setFeaturedProjectId(id);
    void persistFeaturedPatch({ featuredProjectId: id });
  };

  const hiddenProjectIds = useMemo(() => new Set(hiddenProjectIdsState), [hiddenProjectIdsState]);
  const visibleProjects = useMemo(
    () => projects.filter((p) => !hiddenProjectIds.has(p.id)),
    [projects, hiddenProjectIds]
  );

  const handleToggleHideProject = (id: string) => {
    if (!isOwner) return;
    const next = hiddenProjectIdsState.includes(id)
      ? hiddenProjectIdsState.filter((x) => x !== id)
      : [...hiddenProjectIdsState, id];
    setHiddenProjectIdsState(next);
    void persistFeaturedPatch({ hiddenProjectIds: next });
  };

  const handleSetProblemVenue = (id: string, venue: 'home' | 'college') => {
    if (!isOwner) return;
    setVenueOverrides((prev) => {
      const next = { ...prev, [id]: venue };
      void persistFeaturedPatch({ venueOverrides: next });
      return next;
    });
  };

  const handleSetSheetDate = (id: string, dateKey: string | null) => {
    if (!isOwner) return;
    setSheetDateOverrides((prev) => {
      const next = { ...prev };
      if (dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        next[id] = dateKey;
      } else {
        delete next[id];
      }
      void persistFeaturedPatch({ sheetDateOverrides: next });
      return next;
    });
  };

  // Single reliable scroll listener controlling both top navbar and sidebar visibility
  // (avoids IntersectionObserver missing heroWrapRef during AnimatePresence exits).
  useEffect(() => {
    const updateScrollState = () => {
      if (pendingScrollIdRef.current) return;
      const y = window.scrollY;
      const portfolioEl = document.getElementById('portfolio');
      const reachedProfile =
        activeView !== 'portfolio' ||
        (portfolioEl
          ? portfolioEl.getBoundingClientRect().top <= window.innerHeight * 0.35
          : y > window.innerHeight * 0.55);
      const isTop = !reachedProfile;
      const intent = navScrollIntentRef.current;
      if (intent && Date.now() < intent.expiresAt) {
        if (intent.mode === 'top' && y <= 24) {
          navScrollIntentRef.current = null;
          setAtTop(true);
        } else if (intent.mode === 'below' && reachedProfile) {
          navScrollIntentRef.current = null;
          setAtTop(false);
        }
      } else {
        navScrollIntentRef.current = null;
        setAtTop(isTop);
      }
      if (activeView === 'portfolio') {
        if (isTop) {
          setActiveTopId('home');
        }
        if (Date.now() >= navLockUntilRef.current) {
          const contactEl = document.getElementById('contact');
          const achievementsEl = document.getElementById('achievements');
          const nearBottom =
            y + window.innerHeight >= document.documentElement.scrollHeight - 60;
          if (nearBottom) {
            setActiveSidebarId('contact');
          } else if (contactEl && contactEl.getBoundingClientRect().top <= window.innerHeight * 0.65) {
            setActiveSidebarId('contact');
          } else if (
            achievementsEl &&
            achievementsEl.getBoundingClientRect().top <= window.innerHeight * 0.45 &&
            achievementsEl.getBoundingClientRect().bottom >= 120
          ) {
            setActiveSidebarId('achievements');
          } else {
            setActiveSidebarId('portfolio');
          }
        }
      } else {
        if (Date.now() >= navLockUntilRef.current) {
          setActiveSidebarId(activeView);
        }
      }
    };
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [activeView]);

  // Jump directly to pending target (e.g. #contact) before paint when returning from a sidebar view
  useLayoutEffect(() => {
    if (activeView === 'portfolio' && pendingScrollIdRef.current) {
      const targetId = pendingScrollIdRef.current;
      const el = document.getElementById(targetId);
      if (el) {
        pendingScrollIdRef.current = null;
        el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        setAtTop(window.scrollY <= 24);
      }
    }
  }, [activeView]);

  const scrollToElementWhenReady = (elementId: string, behavior: ScrollBehavior = 'smooth') => {
    const el = document.getElementById(elementId);
    if (el) {
      pendingScrollIdRef.current = null;
      el.scrollIntoView({ behavior, block: 'start' });
      return;
    }
    pendingScrollIdRef.current = elementId;
  };

  const handleGoHome = () => {
    setStreakHistoryOpen(false);
    setMobileStreakOpen(false);
    pendingScrollIdRef.current = null;
    navLockUntilRef.current = 0;
    setActiveTopId('home');
    setActiveSidebarId('portfolio');
    if (activeView === 'portfolio' && window.scrollY > 24) {
      navScrollIntentRef.current = { mode: 'top', expiresAt: Date.now() + 1200 };
      setAtTop(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navScrollIntentRef.current = null;
      setActiveView('portfolio');
      setAtTop(true);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleSelectSection = (target: SidebarSectionId, scrollTo?: string) => {
    setStreakHistoryOpen(false);
    setMobileStreakOpen(false);

    if (target === 'achievements') {
      navLockUntilRef.current = Date.now() + 900;
      navScrollIntentRef.current = { mode: 'below', expiresAt: Date.now() + 1200 };
      setActiveSidebarId('achievements');
      setAtTop(false);
      if (activeView === 'portfolio') {
        scrollToElementWhenReady('achievements', 'smooth');
      } else {
        pendingScrollIdRef.current = 'achievements';
        setActiveView('portfolio');
      }
      return;
    }

    if (target === 'contact') {
      navLockUntilRef.current = Date.now() + 1000;
      navScrollIntentRef.current = { mode: 'below', expiresAt: Date.now() + 1200 };
      setActiveTopId('contact');
      setActiveSidebarId('contact');
      setAtTop(false);
      if (activeView === 'portfolio') {
        scrollToElementWhenReady('contact', 'smooth');
      } else {
        pendingScrollIdRef.current = 'contact';
        setActiveView('portfolio');
      }
      return;
    }

    if (target === 'portfolio' && scrollTo === '#hero') {
      navLockUntilRef.current = 0;
      handleGoHome();
      return;
    }

    // Clicking "Portfolio" in the sidebar goes straight to the Coding Analytics Dashboard
    if (target === 'portfolio') {
      navLockUntilRef.current = Date.now() + 800;
      navScrollIntentRef.current = { mode: 'below', expiresAt: Date.now() + 1200 };
      const targetId = (scrollTo || '#portfolio').replace(/^#/, '');
      setActiveSidebarId('portfolio');
      setAtTop(false);
      if (activeView === 'portfolio') {
        scrollToElementWhenReady(targetId, 'smooth');
      } else {
        pendingScrollIdRef.current = targetId;
        setActiveView('portfolio');
      }
      return;
    }

    navLockUntilRef.current = 0;
    navScrollIntentRef.current = null;
    pendingScrollIdRef.current = null;
    if (activeView === 'portfolio') {
      portfolioScrollYRef.current = window.scrollY;
    }
    if (target !== activeView) {
      window.history.pushState(
        { view: target },
        '',
        window.location.pathname + window.location.search
      );
    }
    setActiveView(target);
    setActiveSidebarId(target);
    setActiveTopId('home');
    setAtTop(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const showTopNav = activeView === 'portfolio' && atTop && !pendingScrollIdRef.current;
  const showSidebar = !showTopNav;

  return (
    <div className="min-h-screen bg-[#101010] text-white">
      <a href="#portfolio" className="skip-link">
        Skip to main content
      </a>
      <TopNavBar
        visible={showTopNav}
        activeTopId={activeTopId}
        streakCount={streak.currentStreak}
        streak={streak}
        leetcodeSolved={leetcodeStats.solved}
        mobileStreakOpen={mobileStreakOpen}
        onToggleMobileStreak={() => setMobileStreakOpen((prev) => !prev)}
        onCloseMobileStreak={() => setMobileStreakOpen(false)}
        onActiveTopChange={setActiveTopId}
        onOpenStreak={() => {
          setActiveView('portfolio');
          setStreakHistoryOpen(true);
          requestAnimationFrame(() => {
            document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
          });
        }}
        onSelect={handleSelectSection}
        onOpenMobileMenu={() => {
          setMobileStreakOpen(false);
          setMobileMenuOpen(true);
        }}
      />

      <CollapsibleSidebar
        visible={showSidebar}
        expanded={sidebarExpanded}
        onToggleExpand={() => setSidebarExpanded((prev) => !prev)}
        activeSection={activeSidebarId}
        onLogoClick={handleGoHome}
        onSelect={(section) => handleSelectSection(section)}
      />

      <MobileNavDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        activeSection={activeSidebarId}
        onSelect={(section) => handleSelectSection(section)}
        contact={DEMO_CONTACT}
      />

      <AnimatePresence mode="wait">
        {activeView === 'portfolio' ? (
          <motion.div
            key="view-portfolio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            onAnimationStart={() => {
              const targetId = pendingScrollIdRef.current;
              if (targetId) {
                const el = document.getElementById(targetId);
                if (el) {
                  pendingScrollIdRef.current = null;
                  el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
                  setAtTop(window.scrollY <= 24);
                }
              }
            }}
          >
            <div ref={heroWrapRef}>
              <HeroSection
                profile={DEMO_USER_PROFILE}
                contact={DEMO_CONTACT}
                combinedSolved={combinedSolved}
                leetcodeStats={leetcodeStats}
                gfgStats={gfgStats}
                codeforcesStats={codeforcesStats}
                badges={platformBadges}
                badgesCount={platformBadges.length}
                streak={streak}
                isSyncing={isSyncing}
                onRefreshSync={() => void handleSync()}
              />
            </div>

            <main
              className={`mx-auto max-w-[1440px] space-y-12 px-5 pb-6 pt-2 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8 md:py-12 ${
                sidebarExpanded ? 'md:pl-60' : 'md:pl-24'
              } lg:pr-12`}
            >
              <section id="portfolio" className="scroll-mt-10">
                {syncError && (
                  <div
                    role="status"
                    className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-200"
                  >
                    <span>{syncError}</span>
                    <button
                      type="button"
                      onClick={() => void handleSync()}
                      className="rounded-md border border-amber-500/30 px-2.5 py-1 text-[11px] font-medium text-amber-100 transition-colors hover:bg-amber-500/15"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <DashboardHeader
                  streak={streak}
                  leetcodeSolved={leetcodeStats.solved}
                  historyOpen={streakHistoryOpen}
                  onToggleHistory={() => setStreakHistoryOpen((prev) => !prev)}
                  onCloseHistory={() => setStreakHistoryOpen(false)}
                  syncStatusLabel={syncStatusLabel}
                  isSyncing={isSyncing}
                  onRefreshSync={() => void handleSync()}
                />

                <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[272px_minmax(0,1fr)]">
                  <ErrorBoundary sectionName="Profile card">
                    <ProfileCard
                      profile={DEMO_USER_PROFILE}
                      contact={DEMO_CONTACT}
                      platforms={activePlatforms}
                      isSyncing={isSyncing}
                      onRefreshSync={() => void handleSync()}
                    />
                  </ErrorBoundary>

                  <div className="flex h-full min-w-0 flex-col gap-4">
                    <ErrorBoundary sectionName="Activity heatmap">
                      <ContributionHeatmap
                        streak={streak}
                        combinedSolved={combinedSolved}
                        leetcodeStats={leetcodeStats}
                        gfgStats={gfgStats}
                        codeforcesStats={codeforcesStats}
                        badges={platformBadges}
                        totalContestsAttended={totalContestsAttended}
                        highestRank={highestRank}
                        platformRanks={platformRanks}
                      />
                    </ErrorBoundary>

                    <div className="grid flex-1 grid-cols-2 items-stretch gap-2.5 md:grid-cols-1 md:gap-4 lg:grid-cols-[1.12fr_0.88fr]">
                      <div className="flex h-full min-w-0 flex-col">
                        <ErrorBoundary sectionName="DSA Topic Analysis">
                          <DsaTopicAnalysisCard
                            topics={dsaTopics}
                            mobileOpen={mobileAnalyticsOpen}
                            onToggleMobileOpen={() => setMobileAnalyticsOpen((prev) => !prev)}
                            onViewAllTopics={() => handleSelectSection('topics')}
                            maxDesktopHeight={rightCardHeight}
                          />
                        </ErrorBoundary>
                      </div>

                      <div className="flex h-full min-w-0 flex-col">
                        <ErrorBoundary sectionName="Question Distribution">
                          <QuestionDistributionCard
                            leetcode={leetcodeStats}
                            gfg={gfgStats}
                            hackerrank={hackerrankStats}
                            codechef={codechefStats}
                            codeforces={codeforcesStats}
                            mobileOpen={mobileAnalyticsOpen}
                            onToggleMobileOpen={() => setMobileAnalyticsOpen((prev) => !prev)}
                            onContentHeightChange={setRightCardHeight}
                          />
                        </ErrorBoundary>
                      </div>
                    </div>

                    <ErrorBoundary sectionName="Featured row">
                      <FeaturedRow
                        certificates={credlyCredentials}
                        projects={visibleProjects}
                        featuredCertId={featuredCertId}
                        featuredProjectId={featuredProjectId}
                        onViewAllCertificates={() => handleSelectSection('certifications')}
                        onViewAllProjects={() => handleSelectSection('projects')}
                      />
                    </ErrorBoundary>
                  </div>
                </div>

                {/* Below Public Profile row: stacked full-width Internships & Achievements */}
                <ErrorBoundary sectionName="Internships & Achievements">
                  <ExperienceAndAchievementsRow />
                </ErrorBoundary>
              </section>

              <ContactSection contact={DEMO_CONTACT} />

              <footer className="border-t border-white/8 pt-6 text-center text-xs text-zinc-500">
                <button
                  type="button"
                  onClick={() => {
                    if (isOwner) {
                      setOwnerModalOpen(true);
                    } else {
                      startLogin();
                    }
                  }}
                  className="cursor-default select-none border-0 bg-transparent p-0 font-inherit text-inherit focus:outline-none"
                >
                  ©
                </button>{' '}
                {new Date().getFullYear()} {DEMO_USER_PROFILE.fullName} • Read-only developer portfolio
              </footer>

              {isOwner && ownerModalOpen && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Owner session"
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
                  onClick={() => setOwnerModalOpen(false)}
                >
                  <div
                    className="w-full max-w-xs rounded-2xl border border-white/12 bg-[#161616] p-5 text-left shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#22c55e]">
                      Owner Mode Active
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-white">
                      {ownerLogin ? `@${ownerLogin}` : 'Verified Owner'}
                    </p>
                    {expiresAt && (
                      <p className="mt-1 text-[11px] text-zinc-400">
                        Session valid until{' '}
                        {new Date(expiresAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    )}
                    <div className="mt-4 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setOwnerModalOpen(false)}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void logout().then(() => setOwnerModalOpen(false));
                        }}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </motion.div>
        ) : (
          <motion.main
            key={`view-${activeView}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={`mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 pb-10 pt-20 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8 md:py-10 ${
              sidebarExpanded ? 'md:pl-60' : 'md:pl-24'
            } lg:pr-12`}
          >
            <div className="hidden items-center justify-between pb-1 md:flex">
              <button
                type="button"
                onClick={handleGoHome}
                aria-label="Go to home"
                className="inline-flex items-baseline text-[17px] font-bold tracking-tight text-white transition-opacity hover:opacity-85"
              >
                <span>Ujjawal</span>
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]"
                />
              </button>

              <div
                aria-hidden="true"
                className="pointer-events-none flex select-none items-center"
              >
                <span className="inline-flex items-center gap-1.5 font-mono-num text-sm font-medium text-zinc-200">
                  <Flame className="h-4 w-4 text-zinc-300" strokeWidth={1.65} fill="none" />
                  <span>{streak.currentStreak}</span>
                </span>
              </div>
            </div>

            {activeView === 'resume' && <ResumeSection />}

            {activeView === 'certifications' && (
              <CertificationsPreviewSection
                credentials={selectedCredentials}
                totalCredlyCount={credlyCredentials.length}
                featuredCertId={featuredCertId}
                onFeatureCert={handleFeatureCert}
                onViewAll={() => handleSelectSection('credly')}
                isOwner={isOwner}
              />
            )}

            {activeView === 'credly' && (
              <CredlySection
                credentials={credlyCredentials}
                selectedCertIds={selectedCertIds}
                onToggleSelectCert={handleToggleSelectCert}
                isOwner={isOwner}
              />
            )}

            {activeView === 'projects' && (
              <ProjectsSection
                projects={isOwner ? projects : visibleProjects}
                featuredProjectId={featuredProjectId}
                onFeatureProject={handleFeatureProject}
                hiddenProjectIds={hiddenProjectIds}
                onToggleHideProject={handleToggleHideProject}
                isOwner={isOwner}
              />
            )}

            {activeView === 'topics' && (
              <PracticeHistoryPage
                items={snapshot?.practiceHistory || []}
                streak={streak}
                leetcode={leetcodeStats}
                gfg={gfgStats}
                codeforces={codeforcesStats}
                isOwner={isOwner}
                venueOverrides={venueOverrides}
                onSetVenue={handleSetProblemVenue}
                sheetDateOverrides={sheetDateOverrides}
                onSetSheetDate={handleSetSheetDate}
              />
            )}

            {activeView === 'help' && <HelpSection />}
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
