"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Dashboard from "./_components/Dashboard";
import DashboardSkeleton from "./_components/DashboardSkeleton";
import ErrorState from "./_components/ErrorState";
import Footer from "./_components/Footer";
import LandingSearch from "./_components/LandingSearch";
import SiteHeader from "./_components/SiteHeader";
import { fetchGitHubAnalytics } from "./actions/github";
import type { AnalysisResult } from "../lib/analysis";
import { normalizeUsername, parseUsername } from "../lib/utils/username";
import { resultAnnouncement } from "../lib/utils/announcement";
import type { ProfileView } from "../types/view";

const SITE_TITLE = "GitScope — GitHub Developer Insights";

/** Next.js keeps useSearchParams and Back/Forward in step with the History API. */
function navigate(url: string) {
  if (url !== window.location.pathname + window.location.search) {
    window.history.pushState(null, "", url);
  }
}

type Initial = { user: string; result: AnalysisResult };

function pendingView(user: string): ProfileView {
  return user ? { status: "loading", user } : { status: "empty", user: "" };
}

function resultView(user: string, result: AnalysisResult): ProfileView {
  if (result.data) {
    return { status: "success", user, analytics: result.data };
  }
  if (result.error) return { status: "error", user, error: result.error };
  return pendingView(user);
}

export default function ClientPage({ initial }: { initial?: Initial }) {
  const searchParams = useSearchParams();
  const urlUser = normalizeUsername(searchParams.get("user") || "");
  // The server's analysis applies only to the profile it was made for.
  const [view, setView] = useState<ProfileView>(() =>
    initial && normalizeUsername(initial.user) === urlUser
      ? resultView(urlUser, initial.result)
      : pendingView(urlUser)
  );
  const [searchValue, setSearchValue] = useState(urlUser);
  const [validation, setValidation] = useState("");
  const [heroPassed, setHeroPassed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  // The URL is the source of truth for the selected profile, so Back and
  // Forward restore it. Adjusting during render avoids a frame of the old one.
  if (urlUser.toLowerCase() !== view.user.toLowerCase()) {
    setView(pendingView(urlUser));
    setSearchValue(urlUser);
    setValidation("");
  }

  // Each loading view is one request. Replacing the view discards its result.
  useEffect(() => {
    if (view.status !== "loading") return;
    const { user } = view;
    let stale = false;
    fetchGitHubAnalytics(user).then(
      (result) => {
        if (!stale) setView(resultView(user, result));
      },
      () => {
        // The action itself can reject, e.g. when the connection drops.
        if (stale) return;
        setView({
          status: "error",
          user,
          error: {
            message: "The analysis request did not complete",
            status: 0,
            type: "network_error",
          },
        });
      }
    );
    return () => {
      stale = true;
    };
  }, [view]);

  // In-app navigation does not rerender metadata, so keep the tab title current.
  useEffect(() => {
    if (view.status === "empty") document.title = SITE_TITLE;
    else if (view.status === "success") {
      const { name, username } = view.analytics.profile;
      document.title = `${name} (@${username}) — GitScope`;
    } else if (view.status === "loading") {
      document.title = `@${view.user} — GitScope`;
    } else document.title = "Profile unavailable — GitScope";
  }, [view]);

  useEffect(() => {
    const hero = heroRef.current;
    if (view.status !== "empty" || !hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroPassed(!entry.isIntersecting),
      { rootMargin: "-64px 0px 0px" }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [view.status]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey) return;
      const tag = (event.target as HTMLElement).tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const loading = view.status === "loading";
  const showHeaderSearch = view.status !== "empty" || heroPassed;

  function submit(value = searchValue) {
    const clean = normalizeUsername(value);
    const problem = !clean
      ? "Enter a GitHub username to continue."
      : !parseUsername(clean)
        ? "Use a valid GitHub username (letters, numbers, and hyphens)."
        : "";
    if (problem) {
      setValidation(problem);
      inputRef.current?.focus();
      return;
    }
    if (loading) return;
    setValidation("");
    setSearchValue(clean);
    navigate(`/?user=${encodeURIComponent(clean.toLowerCase())}`);
  }

  function changeSearch(value: string) {
    setSearchValue(value);
    setValidation("");
  }

  // One search surface is active at a time: it takes the focus shortcut and errors.
  const headerSearch = {
    value: searchValue,
    setValue: changeSearch,
    submit,
    loading,
    validation: showHeaderSearch ? validation : "",
  };
  const heroSearch = {
    ...headerSearch,
    validation: showHeaderSearch ? "" : validation,
  };

  return (
    <div className="page-glow min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader
        search={headerSearch}
        inputRef={showHeaderSearch ? inputRef : undefined}
        showSearch={showHeaderSearch}
        onHome={() => {
          setValidation("");
          navigate("/");
        }}
      />
      {/* Always mounted, so a change of its text is announced. */}
      <p role="status" className="sr-only">
        {resultAnnouncement(view)}
      </p>
      <main
        id="main-content"
        aria-busy={loading}
        className="mx-auto min-h-[calc(100vh-9rem)] w-full max-w-7xl px-4 py-9 sm:px-6 md:py-12 lg:px-8"
      >
        {view.status === "empty" && (
          <LandingSearch
            search={heroSearch}
            inputRef={showHeaderSearch ? undefined : inputRef}
            inactive={showHeaderSearch}
            heroRef={heroRef}
          />
        )}
        {view.status === "loading" && <DashboardSkeleton />}
        {view.status === "error" && (
          <ErrorState
            error={view.error}
            username={view.user}
            retry={() => setView(pendingView(view.user))}
            focusSearch={() => inputRef.current?.focus()}
          />
        )}
        {view.status === "success" && (
          <Dashboard
            key={view.analytics.profile.username}
            analytics={view.analytics}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
