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
    tone: "tile-yellow",
  },
  {
    title: "Stack",
    copy: "Languages represented across original public repositories.",
    Icon: LayersIcon,
    tone: "tile-mint",
  },
  {
    title: "Repositories",
    copy: "Projects ranked by stars, forks, and recency.",
    Icon: RepositoryIcon,
    tone: "tile-lilac",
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
      className="mx-auto flex max-w-6xl flex-col items-center pt-5 text-center md:pt-[clamp(1.5rem,5vh,3.5rem)]"
    >
      <p className="eyebrow-pill animate-fade-in">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-primary"
        />
        GitHub developer insights
      </p>
      <h1 className="hero-title animate-slide-up">
        GitHub profiles,{" "}
        <span className="block text-primary">beautifully clear.</span>
      </h1>
      <p className="mt-6 max-w-2xl animate-slide-up text-balance text-base leading-7 text-muted sm:text-lg sm:leading-8">
        Explore repositories, languages, activity patterns, and public
        development signals from GitHub data.
      </p>
      <div className="hero-search mt-9" inert={inactive}>
        <ProfileSearchForm {...search} inputRef={inputRef} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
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
        {PREVIEWS.map(({ title, copy, Icon, tone }) => (
          <div key={title} className={`tile ${tone}`}>
            <Icon size={28} />
            <h2 className="display mt-10 text-3xl">{title}</h2>
            <p className="mt-2 text-sm leading-6">{copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
