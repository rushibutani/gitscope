import ProfileSearchForm, {
  type ProfileSearchFormProps,
} from "../../components/layout/ProfileSearchForm";
import { ActivityIcon, LayersIcon, RepositoryIcon } from "../../components/ui";

const EXAMPLES = ["torvalds", "sindresorhus", "gaearon"];

const PREVIEWS = [
  {
    title: "Activity",
    copy: "Public repository update patterns across the last year.",
    Icon: ActivityIcon,
  },
  {
    title: "Stack",
    copy: "Languages represented across original public repositories.",
    Icon: LayersIcon,
  },
  {
    title: "Repositories",
    copy: "Projects ranked by stars, forks, and recency.",
    Icon: RepositoryIcon,
  },
];

export default function LandingSearch({
  search,
  inputRef,
  inactive,
  heroRef,
}: {
  search: ProfileSearchFormProps;
  inputRef: ProfileSearchFormProps["inputRef"];
  inactive: boolean;
  heroRef: React.RefObject<HTMLElement | null>;
}) {
  return (
    <section
      ref={heroRef}
      className="mx-auto flex max-w-5xl flex-col items-center pt-5 text-center md:pt-[clamp(2rem,6vh,3.5rem)]"
    >
      <p className="eyebrow">GitHub developer insights</p>
      <h1 className="mt-5 max-w-3xl text-balance text-4xl font-semibold tracking-[-.04em] sm:text-5xl">
        Understand any GitHub profile at a glance.
      </h1>
      <p className="mt-5 max-w-2xl text-balance text-base leading-7 text-muted">
        Explore repositories, languages, activity patterns, and public
        development signals from GitHub data.
      </p>
      <div className="mt-8 w-full" inert={inactive}>
        <ProfileSearchForm {...search} inputRef={inputRef} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-muted">
        <span>Try an example</span>
        {EXAMPLES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => search.submit(name)}
            className="focus-ring min-h-6 rounded font-mono text-foreground transition-colors hover:text-primary"
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mt-16 w-full border-y border-border text-left">
        <div className="grid md:grid-cols-3">
          {PREVIEWS.map(({ title, copy, Icon }, index) => (
            <div
              key={title}
              className={`preview-item ${index ? "md:border-l md:border-border" : ""}`}
            >
              <div className="flex items-center gap-3 text-primary">
                <Icon size={20} />
                <span className="font-mono text-xs">0{index + 1}</span>
              </div>
              <h2 className="mt-7 text-base font-medium">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
