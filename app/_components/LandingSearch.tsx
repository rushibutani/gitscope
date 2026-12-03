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
      className="relative isolate mx-auto flex max-w-5xl flex-col items-center pt-5 text-center md:pt-[clamp(1.5rem,5vh,3.5rem)]"
    >
      <div aria-hidden="true" className="hero-grid" />
      <p className="eyebrow-pill animate-fade-in">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-primary"
        />
        GitHub developer insights
      </p>
      <h1 className="mt-6 max-w-4xl animate-slide-up text-balance text-4xl font-semibold leading-[1.08] tracking-[-.045em] sm:text-6xl">
        Understand any GitHub profile{" "}
        <span className="hero-accent sm:mx-auto sm:block sm:w-fit">
          at a glance.
        </span>
      </h1>
      <p className="mt-6 max-w-2xl animate-slide-up text-balance text-base leading-7 text-muted sm:text-lg sm:leading-8">
        Explore repositories, languages, activity patterns, and public
        development signals from GitHub data.
      </p>
      <div className="mt-9 w-full" inert={inactive}>
        <ProfileSearchForm {...search} inputRef={inputRef} />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted">
        <span className="mr-1">Try an example</span>
        {EXAMPLES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => search.submit(name)}
            className="chip"
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mt-16 grid w-full gap-4 text-left md:grid-cols-3">
        {PREVIEWS.map(({ title, copy, Icon }, index) => (
          <div key={title} className="panel panel-body">
            <div className="flex items-center justify-between">
              <span className="icon-tile">
                <Icon size={20} />
              </span>
              <span aria-hidden="true" className="font-mono text-xs text-muted">
                0{index + 1}
              </span>
            </div>
            <h2 className="mt-5 text-base font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
