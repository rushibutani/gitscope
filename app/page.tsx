import { cache } from "react";
import type { Metadata } from "next";
import ClientPage from "./ClientPage";
import { getAnalysis } from "../lib/analysis";
import { SITE_URL } from "../lib/constants/thresholds";
import { parseUsername } from "../lib/utils/username";

interface PageProps {
  searchParams: Promise<{ user?: string | string[] }>;
}

/** Metadata and the page share one analysis per request. */
const analyzeOnce = cache(getAnalysis);

async function requestedUser({ searchParams }: PageProps) {
  const { user } = await searchParams;
  // Match URLSearchParams.get, which the client uses: the first value wins.
  return (Array.isArray(user) ? user[0] : user) || "";
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const requested = await requestedUser(props);
  if (!requested) return {};

  const login = parseUsername(requested);
  const result = login ? await analyzeOnce(login) : undefined;
  if (!result?.data) {
    // Keep invalid and failed profiles out of search indexes.
    return {
      title: "Profile unavailable — GitScope",
      robots: { index: false },
      alternates: { canonical: null },
    };
  }

  const { profile } = result.data;
  const title = `${profile.name} (@${profile.username}) — GitScope`;
  const description = `Explore public GitHub repository, language, contribution, and activity insights for @${profile.username}.`;
  return {
    title,
    description,
    // The page renders these tags: Next.js drops the query from a "/" URL.
    alternates: { canonical: null },
    openGraph: {
      type: "website",
      siteName: "GitScope",
      title,
      description: profile.bio || description,
      images: [profile.avatarUrl],
    },
  };
}

export default async function HomePage(props: PageProps) {
  const requested = await requestedUser(props);
  // No Suspense fallback here: a shared link gets complete HTML.
  const initial = requested
    ? { user: requested, result: await analyzeOnce(requested) }
    : undefined;
  const login = initial?.result.data?.profile.username.toLowerCase();
  const url = login ? `${SITE_URL}/?user=${login}` : undefined;
  return (
    <>
      {url && (
        <>
          <link rel="canonical" href={url} />
          <meta property="og:url" content={url} />
        </>
      )}
      <ClientPage initial={initial} />
    </>
  );
}
