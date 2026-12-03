import { useEffect, useState } from "react";
import GitScopeBrand from "../../components/brand/GitScopeBrand";
import ProfileSearchForm, {
  type ProfileSearchFormProps,
} from "../../components/layout/ProfileSearchForm";
import { ExternalLinkIcon, GitHubIcon } from "../../components/ui";

export default function SiteHeader({
  search,
  inputRef,
  showSearch,
  onHome,
}: {
  search: ProfileSearchFormProps;
  inputRef: ProfileSearchFormProps["inputRef"];
  showSearch: boolean;
  onHome: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-background transition-[border-color,box-shadow] duration-300 ${
        scrolled
          ? "border-[#303844] shadow-[0_8px_24px_rgba(0,0,0,.32)]"
          : "border-[#272e37]"
      }`}
    >
      <div
        className={`mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-2.5 lg:px-8 ${
          showSearch ? "flex-wrap md:flex-nowrap" : "flex-nowrap"
        }`}
      >
        <button
          type="button"
          onClick={onHome}
          className="focus-ring shrink-0 rounded-lg text-left"
        >
          <GitScopeBrand />
        </button>
        <div
          className={`header-actions ${showSearch ? "header-actions-searching" : ""}`}
        >
          <div
            className={`header-search ${showSearch ? "header-search-visible" : ""}`}
            inert={!showSearch}
          >
            <ProfileSearchForm {...search} inputRef={inputRef} compact />
          </div>
          <a
            href="https://github.com/rushibutani/gitscope"
            target="_blank"
            rel="noreferrer"
            className="header-repo-link focus-ring w-11 shrink-0 justify-center px-0 sm:w-auto sm:justify-start sm:px-3"
            aria-label="View the GitScope repository on GitHub"
          >
            <GitHubIcon size={17} className="shrink-0" />
            <span className="hidden sm:inline">GitHub</span>
            <ExternalLinkIcon className="hidden shrink-0 sm:block" />
          </a>
        </div>
      </div>
    </header>
  );
}
