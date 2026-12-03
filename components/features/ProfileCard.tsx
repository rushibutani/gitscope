import Image from "next/image";
import type { ProfileData } from "../../types/github";
import {
  CalendarIcon,
  CompanyIcon,
  ExternalLinkIcon,
  LocationIcon,
} from "../ui";
import { formatCompactNumber } from "../../lib/utils/formatting";
import { safeWebsiteUrl } from "../../lib/utils/url";

export default function ProfileCard({ profile }: { profile: ProfileData }) {
  const website = safeWebsiteUrl(profile.blog);
  return (
    <section
      aria-labelledby="profile-title"
      className="border-b border-border pb-10"
    >
      <p className="eyebrow mb-6">Profile overview</p>
      <div className="grid gap-7 md:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_minmax(230px,auto)] lg:items-center">
        <Image
          src={profile.avatarUrl}
          alt={`${profile.name}'s avatar`}
          width={96}
          height={96}
          loading="eager"
          fetchPriority="high"
          className="h-20 w-20 rounded-xl bg-surface object-cover ring-1 ring-border sm:h-24 sm:w-24"
        />
        <div className="min-w-0">
          <h1
            id="profile-title"
            className="break-words text-3xl font-semibold tracking-[-.03em]"
          >
            {profile.name}
          </h1>
          <p className="mt-1 font-mono text-sm text-primary">
            @{profile.username}
          </p>
          {profile.bio && (
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
              {profile.bio}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <LocationIcon />
                {profile.location}
              </span>
            )}
            {profile.company && (
              <span className="inline-flex items-center gap-1.5">
                <CompanyIcon />
                {profile.company}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon />
              Joined {profile.joinDate}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <a
              className="text-link"
              href={profile.profileUrl}
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub <ExternalLinkIcon />
            </a>
            {website && (
              <a
                className="text-link"
                href={website}
                target="_blank"
                rel="noreferrer"
              >
                Website <ExternalLinkIcon />
              </a>
            )}
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-4 border-t border-border pt-5 text-right sm:gap-6 md:col-span-2 md:text-left lg:col-span-1 lg:text-right lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          {[
            ["Followers", profile.followers],
            ["Following", profile.following],
            ["Public repos", profile.publicRepos],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] uppercase tracking-wider text-muted">
                {label}
              </dt>
              <dd
                className="mt-1 font-mono text-base font-medium"
                title={Number(value).toLocaleString("en-US")}
              >
                {formatCompactNumber(Number(value))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
