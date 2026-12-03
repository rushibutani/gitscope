"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProfileCard from "../components/features/ProfileCard";
import ContributionChart from "../components/features/ContributionChart";
import LanguageChart from "../components/features/LanguageChart";
import RepoTable from "../components/features/repositories/RepoTable";
import MetricStrip from "../components/features/MetricStrip";
import RepositoryHighlights from "../components/features/RepositoryHighlights";
import ProfileSearchForm, { type ProfileSearchFormProps } from "../components/layout/ProfileSearchForm";
import Footer from "./_components/Footer";
import { fetchGitHubAnalytics } from "./actions/github";
import type { AnalysisResult } from "../lib/analysis";
import { normalizeUsername, parseUsername } from "../lib/utils/username";
import type { ApiError, GitHubAnalytics } from "../types/github";
import { ActivityIcon, ExternalLinkIcon, GitHubIcon, LayersIcon, RepositoryIcon } from "../components/ui";
import { noOriginalsMessage } from "../lib/utils/coverage";
import GitScopeBrand from "../components/brand/GitScopeBrand";

type PageState = "empty" | "loading" | "error" | "success";
const SITE_TITLE = "GitScope — GitHub Developer Insights";

/** Next.js keeps useSearchParams and Back/Forward in step with the History API. */
function navigate(url: string) {
  if (url !== window.location.pathname + window.location.search) {
    window.history.pushState(null, "", url);
  }
}

type Initial = { user: string; result: AnalysisResult };

export default function ClientPage({ initial }: { initial?: Initial }) {
  const searchParams = useSearchParams();
  const initialUser = normalizeUsername(searchParams.get("user") || "");
  // The server's analysis applies only to the profile it was made for.
  const served = initial && normalizeUsername(initial.user) === initialUser ? initial.result : undefined;
  const [searchValue, setSearchValue] = useState(initialUser);
  const [username, setUsername] = useState(initialUser);
  const [pageState, setPageState] = useState<PageState>(!initialUser ? "empty" : served?.data ? "success" : served?.error ? "error" : "loading");
  const [analytics, setAnalytics] = useState<GitHubAnalytics | null>(served?.data ?? null);
  const [error, setError] = useState<ApiError | null>(served?.error ?? null);
  const [validation, setValidation] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [heroPassed, setHeroPassed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const requestIdRef = useRef(0);

  async function loadProfile(user: string) {
    const requestId = ++requestIdRef.current;
    setPageState("loading"); setError(null);
    try {
      const result = await fetchGitHubAnalytics(user);
      if (requestId !== requestIdRef.current) return;
      if (result.error) { setError(result.error); setPageState("error"); return; }
      if (result.data) { setAnalytics(result.data); setPageState("success"); }
    } catch {
      // The action itself can reject, e.g. when the connection to GitScope drops.
      if (requestId !== requestIdRef.current) return;
      setError({ message: "The analysis request did not complete", status: 0, type: "network_error" });
      setPageState("error");
    }
  }

  useEffect(() => {
    const urlUser = normalizeUsername(searchParams.get("user") || "");
    setValidation("");
    if (!urlUser) {
      requestIdRef.current++;
      setUsername(""); setSearchValue(""); setAnalytics(null); setError(null); setPageState("empty");
      return;
    }
    const isCurrentUser = urlUser.toLowerCase() === username.toLowerCase();
    const requestAlreadyStarted = requestIdRef.current > 0;
    // Already rendered by the server, whether it succeeded or failed.
    if (isCurrentUser && !requestAlreadyStarted && served) return;
    if (isCurrentUser && (pageState === "success" || (pageState === "loading" && requestAlreadyStarted))) return;
    setUsername(urlUser); setSearchValue(urlUser); void loadProfile(urlUser);
    // Reconcile state from the URL so browser Back and Forward restore profiles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);
  // In-app navigation does not rerender metadata, so keep the tab title current.
  useEffect(() => {
    if (pageState === "empty") document.title = SITE_TITLE;
    else if (pageState === "success" && analytics) document.title = `${analytics.profile.name} (@${analytics.profile.username}) — GitScope`;
    else if (pageState === "loading") document.title = `@${username} — GitScope`;
    else document.title = "Profile unavailable — GitScope";
  }, [pageState, analytics, username]);
  useEffect(() => {
    if (pageState !== "empty") { setHeroPassed(true); return; }
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setHeroPassed(!entry.isIntersecting), { rootMargin: "-64px 0px 0px" });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pageState]);
  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 4);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !["INPUT", "TEXTAREA", "SELECT"].includes((event.target as HTMLElement).tagName)) { event.preventDefault(); inputRef.current?.focus(); }
    };
    window.addEventListener("keydown", onKeyDown); return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function submit(value = searchValue) {
    const clean = normalizeUsername(value);
    if (!clean) { setValidation("Enter a GitHub username to continue."); inputRef.current?.focus(); return; }
    if (!parseUsername(clean)) { setValidation("Use a valid GitHub username (letters, numbers, and hyphens)."); inputRef.current?.focus(); return; }
    if (loading) return;
    // The URL is the source of truth for the selected profile. Updating
    // `username` here would make the URL-sync effect think this profile was
    // already loaded and skip the request when navigating from one result to
    // another.
    setValidation(""); setSearchValue(clean);
    navigate(`/?user=${encodeURIComponent(clean.toLowerCase())}`);
  }
  const loading = pageState === "loading";
  const showHeaderSearch = pageState !== "empty" || heroPassed;
  // One search surface is active at a time: it takes the focus shortcut and errors.
  const searchProps = (active: boolean): ProfileSearchFormProps => ({
    value: searchValue,
    setValue: (value) => { setSearchValue(value); setValidation(""); },
    submit,
    loading,
    validation: active ? validation : "",
    inputRef: active ? inputRef : undefined,
  });

  return <div className="min-h-screen bg-background text-foreground">
    <a href="#main-content" className="skip-link">Skip to content</a>
    <header className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${scrolled ? "border-[#303844] bg-background shadow-[0_8px_24px_rgba(0,0,0,.32)]" : "border-[#272e37] bg-background/95 backdrop-blur-md"}`}>
      <div className={`mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-2.5 lg:px-8 ${showHeaderSearch ? "flex-wrap md:flex-nowrap" : "flex-nowrap"}`}>
        <button onClick={() => { setValidation(""); navigate("/"); }} className="focus-ring shrink-0 rounded-lg text-left">
          <GitScopeBrand />
        </button>
        <div className={`header-actions ${showHeaderSearch ? "header-actions-searching" : ""}`}>
          <div className={`header-search ${showHeaderSearch ? "header-search-visible" : ""}`} inert={!showHeaderSearch}>
            <ProfileSearchForm {...searchProps(showHeaderSearch)} compact />
          </div>
          <a href="https://github.com/rushibutani/gitscope" target="_blank" rel="noreferrer" className="header-repo-link focus-ring w-11 shrink-0 justify-center px-0 sm:w-auto sm:justify-start sm:px-3" aria-label="View the GitScope repository on GitHub"><GitHubIcon size={17} className="shrink-0" /><span className="hidden sm:inline">GitHub</span><ExternalLinkIcon className="hidden shrink-0 sm:block" /></a>
        </div>
      </div>
    </header>
    <main id="main-content" aria-busy={loading} className="mx-auto min-h-[calc(100vh-9rem)] w-full max-w-7xl px-4 py-9 sm:px-6 md:py-12 lg:px-8">
      {pageState === "empty" && <LandingSearch {...searchProps(!showHeaderSearch)} inactive={showHeaderSearch} heroRef={heroRef} />}
      {pageState === "loading" && <DashboardSkeleton />}
      {pageState === "error" && error && <ErrorState error={error} username={username} retry={() => void loadProfile(username)} focusSearch={() => inputRef.current?.focus()} />}
      {pageState === "success" && analytics && <Dashboard analytics={analytics} />}
    </main>
    <Footer />
  </div>;
}

function LandingSearch({ heroRef, inactive, ...props }: ProfileSearchFormProps & { heroRef: React.RefObject<HTMLElement | null>; inactive: boolean }) {
  return <section ref={heroRef} className="mx-auto flex max-w-5xl flex-col items-center pt-5 text-center md:pt-[clamp(2rem,6vh,3.5rem)]">
    <p className="eyebrow">GitHub developer insights</p>
    <h1 className="mt-5 max-w-3xl text-balance text-4xl font-semibold tracking-[-.04em] sm:text-5xl">Understand any GitHub profile at a glance.</h1>
    <p className="mt-5 max-w-2xl text-balance text-base leading-7 text-muted">Explore repositories, languages, activity patterns, and public development signals from GitHub data.</p>
    <div className="mt-8 w-full" inert={inactive}><ProfileSearchForm {...props} /></div>
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-muted"><span>Try an example</span>{["torvalds", "sindresorhus", "gaearon"].map((name) => <button key={name} onClick={() => props.submit(name)} className="focus-ring rounded font-mono text-foreground transition-colors hover:text-primary">{name}</button>)}</div>
    <div className="mt-16 w-full border-y border-border text-left"><div className="grid md:grid-cols-3">{[["01", "Activity", "Public repository update patterns across the last year.", ActivityIcon], ["02", "Stack", "Languages represented across original public repositories.", LayersIcon], ["03", "Repositories", "Projects ranked by stars, forks, and recency.", RepositoryIcon]].map(([number, title, copy, Icon], index) => <div key={title as string} className={`preview-item ${index ? "md:border-l md:border-border" : ""}`}><div className="flex items-center gap-3 text-primary"><Icon size={20} /><span className="font-mono text-xs">{number as string}</span></div><h2 className="mt-7 text-base font-medium">{title as string}</h2><p className="mt-2 text-sm leading-6 text-muted">{copy as string}</p></div>)}</div></div>
  </section>;
}

function Dashboard({ analytics }: { analytics: GitHubAnalytics }) {
  const { profile, activity, repositories, languages, contributions, coverage } = analytics;
  const noOriginals = noOriginalsMessage(coverage);
  // The calendar has its own source, so it shows even without original repositories.
  return <div className="space-y-14"><ProfileCard profile={profile} />
    <MetricStrip analytics={analytics} />
    <ContributionChart contributions={contributions} activity={activity} />
    {!repositories.length ? <section className="rounded-xl border border-border bg-surface px-6 py-14 text-center"><h2 className="text-2xl font-semibold">{noOriginals.title}</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">{noOriginals.detail}</p></section> : <>
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]"><LanguageChart languages={languages} coverage={coverage} /><ProfileSignals analytics={analytics} /></div>
    <RepositoryHighlights repositories={repositories} /><RepoTable repositories={repositories} coverage={coverage} /></>}
  </div>;
}

function ProfileSignals({ analytics }: { analytics: GitHubAnalytics }) {
  const { languages, repositories, activity, coverage } = analytics; const top = languages[0];
  // The share and the name come from the same repository: the most starred one.
  const topRepo = [...repositories].sort((a, b) => b.stars - a.stars)[0];
  const totalStars = repositories.reduce((sum, r) => sum + r.stars, 0); const topShare = totalStars && topRepo ? Math.round((topRepo.stars / totalStars) * 100) : 0;
  // Past 100 public repositories only the latest 100 are read, so counts say what they cover.
  const latest = coverage.publicRepos > coverage.fetchedRepos ? ` of the latest ${coverage.fetchedRepos}` : "";
  const signals = [["Primary language", top ? `${top.language} · ${top.percentage.toFixed(1)}% of analyzed code` : "No language data"], ["Language breadth", languages.length ? `${languages.length} language${languages.length === 1 ? "" : "s"} represented` : "Not available"], ["Repository concentration", totalStars ? `${topShare}% of stars${latest ? ` in the latest ${coverage.fetchedRepos} repositories` : ""} belong to the top repository (${topRepo.name})` : "No stars across analyzed repositories"], ["Recent maintenance", `${activity.activeReposCount}${latest} repos updated in the last 3 months`]];
  return <section><SectionHeading title="Profile Signals" description="Deterministic observations from public data." /><dl className="mt-6 divide-y divide-border border-y border-border">{signals.map(([term, detail]) => <div key={term} className="py-4"><dt className="text-xs uppercase tracking-wider text-muted">{term}</dt><dd className="mt-1.5 text-sm leading-6">{detail}</dd></div>)}</dl></section>;
}

function SectionHeading({ title, description }: { title: string; description: string }) { return <div><h2 className="text-xl font-semibold tracking-tight">{title}</h2><p className="mt-1.5 text-sm text-muted">{description}</p></div>; }
function DashboardSkeleton() { return <div aria-label="Analyzing profile" aria-busy="true" className="space-y-10"><span className="sr-only">Analyzing profile</span><div className="skeleton h-36"/><div className="grid grid-cols-2 gap-px border-y border-border py-6 md:grid-cols-3">{[1,2,3].map(i=><div key={i} className="px-4"><div className="skeleton h-8 w-20"/><div className="skeleton mt-3 h-3 w-24"/></div>)}</div><div className="skeleton h-72"/><div className="grid gap-8 md:grid-cols-2"><div className="skeleton h-72"/><div className="skeleton h-72"/></div><div className="skeleton h-80"/></div>; }
function ErrorState({ error, username, retry, focusSearch }: { error: ApiError; username: string; retry: () => void; focusSearch: () => void }) {
  const content = error.type === "not_found" ? ["User not found", `We couldn't find a public GitHub profile for @${username}.`] : error.type === "rate_limit" ? ["Request limit reached", error.message] : error.type === "network_error" ? ["Connection interrupted", "The analysis didn't complete. Check your connection and try again."] : ["Something went wrong", "The profile couldn't be analyzed right now. Please try again."];
  return <section role="alert" aria-live="polite" className="mx-auto max-w-xl border-y border-border py-16 text-center"><p className="eyebrow">Analysis unavailable</p><h1 className="mt-4 text-3xl font-semibold tracking-tight">{content[0]}</h1><p className="mt-3 text-sm leading-6 text-muted">{content[1]}</p><div className="mt-7 flex justify-center gap-3"><button className="secondary-button" onClick={focusSearch}>Try another username</button>{error.type !== "not_found" && <button className="primary-button" onClick={retry}>Retry</button>}</div></section>;
}
