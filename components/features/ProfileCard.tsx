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
    <section aria-labelledby="profile-title" className="panel panel-body">
      <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)]">
        <Image
          src={profile.avatarUrl}
          alt={`${profile.name}'s avatar`}
          width={96}
          height={96}
          loading="eager"
          fetchPriority="high"
          className="h-20 w-20 rounded-[1.75rem] bg-surface-2 object-cover shadow-[var(--shadow-raised)] ring-1 ring-border-strong sm:h-24 sm:w-24"
        />
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h1
            id="profile-title"
            className="display break-words text-4xl sm:text-5xl"
          >
            {profile.name}
          </h1>
          <p className="mt-2 break-all font-mono text-sm text-primary">
            @{profile.username}
          </p>
          {profile.bio && (
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
              {profile.bio}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            {profile.location && (
              <span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
                <LocationIcon className="shrink-0" />
                {profile.location}
              </span>
            )}
            {profile.company && (
              <span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
                <CompanyIcon className="shrink-0" />
                {profile.company}
              </span>
            )}
            <span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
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
        <dl className="grid grid-cols-3 gap-4 border-t border-border pt-5 sm:col-span-2">
          {[
            ["Followers", profile.followers],
            ["Following", profile.following],
            ["Public repos", profile.publicRepos],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd
                className="display mt-1 text-2xl"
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
