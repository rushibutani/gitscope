# GitScope — GitHub Developer Insights

GitScope helps you understand a public GitHub profile and find a repository worth opening. Built with Next.js 16, React 19, strict TypeScript and Tailwind CSS 3.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)

## ✨ Features

- **Profile overview**: avatar, bio, location, company, join date, followers, following and public repository count
- **Headline figures**: stars and forks on the analyzed repositories, and contributions, each labelled with what it covers
- **Contribution calendar**: the 12 months GitHub shows on the profile. Pick a day by tap, hover, keyboard (one Tab stop, arrow keys between days), the previous and next day buttons, or the date picker
- **Languages**: bars showing each language's share of bytes in the analyzed repositories
- **Highlights and signals**: leaders by stars, forks and latest push, plus plain observations from the same data
- **Repository explorer**: a searchable table of original repositories, sortable by every column, shown 20 at a time
- **Shareable links**: `/?user=<login>` is rendered on the server, and Back and Forward restore profiles
- **Light and dark themes**: follows the system setting until you pick one with the header toggle
- **States**: loading skeletons, retryable errors, rate limit wait times and explanations when there is nothing to show

## 🏗️ Architecture

```
app/
├── page.tsx               # Reads ?user=, runs the analysis, sets metadata
├── ClientPage.tsx         # Search, navigation and the current view
├── actions/github.ts      # Server Action for in-app searches
└── _components/           # Header, landing page, dashboard, loading and error states
components/
├── features/              # Profile, calendar, languages, highlights, repository table
├── layout/                # Search form
├── brand/ and ui/         # Logo and icons
lib/
├── analysis.ts            # Orchestration: deadlines, concurrency, result reuse
├── github-api.ts          # GitHub requests and error classification
├── transformers.ts        # Pure calculations
├── constants/             # Limits
└── utils/                 # Parsing, formatting, sorting and wording
types/                     # Shared types
tests/                     # Node test runner
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20.9+ and npm/yarn/pnpm
- GitHub account (for API testing)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd gitscope
```

2. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

3. **(Recommended) Configure GitHub Token for Production:**

This app uses GitHub's REST API with the following limits:

- **Without token:** 60 requests/hour (2-3 searches)
- **With token:** 5,000 requests/hour (hundreds of searches)

For production deployment, add a GitHub Personal Access Token:

```bash
# Create .env.local file
cp .env.example .env.local
```

Then add your token to `.env.local`:

```bash
GITHUB_TOKEN=github_pat_your_token_here
```

**How to create a token:**

1. Go to GitHub Settings → Developer settings → Personal access tokens → [Fine-grained tokens](https://github.com/settings/personal-access-tokens/new)
2. Set an expiry date and keep repository access at **Public repositories** (read-only)
3. Add no permissions
4. Copy the token into `.env.local`

⚠️ **Security Note:** The token is used **server-side only** and never exposed to the browser. It's automatically ignored by git.

4. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Testing

```bash
npm test
```

Tests use Node's built-in runner and need Node.js 22.18 or newer.

Run the other checks with:

```bash
npm run lint
npm run build
npm run typecheck
```

GitHub Actions runs all four on every pull request and on pushes to `main`.

### Building for Production

```bash
npm run build
npm run start
```

## 🎨 Design

Light and dark themes with a green accent, Inter for text and JetBrains Mono for figures. Both sets of color tokens live in `app/globals.css`, and `tests/theme.test.ts` checks their contrast. A small script in the page head applies the theme before the first paint. Reduced motion preferences are respected.

## 🔧 Key Technical Decisions

### 1. One Analysis per Navigation

A shared profile link is analyzed on the server, and in-app searches use a Server Action. Both call `getAnalysis`.

### 2. JavaScript

A shared profile link arrives as rendered HTML. Searching, sorting and picking calendar days need JavaScript.

### 3. Data Transformation Layer

Raw GitHub API responses are transformed server-side into UI-ready data structures, minimizing client payload.

### 4. Contribution Data, with a Labelled Fallback

GitHub's REST API doesn't expose contribution counts, so GitScope reads the public calendar GitHub renders for every profile (`github.com/users/<username>/contributions`, cached for an hour) and uses its exact daily counts and intensity levels.

That page isn't a formal API. If it can't be fetched or parsed, the chart falls back to the dates of the latest push to the user's public repositories, and says so: its title changes to "Public Repository Activity" and a note explains what the cells represent. An estimate is never presented as GitHub's count.

Language share and the repository figures are calculated from up to 100 most recently updated repositories, with languages fetched for the ten most recently updated original (non-fork) repositories.

### 5. Bounded Upstream Work

- A shared profile link is rendered on the server; the page and its metadata use one analysis
- An analysis has a 12 second deadline; the calendar and language reads have 6 seconds, then the profile renders without them
- Concurrent searches for a login share one analysis, and at most four analyses run at once
- Complete results are reused for 5 minutes, and GitHub responses are cached for 1 hour
- Rate limit responses are reported with the wait time when GitHub gives one

These limits apply to each server instance. They do not limit individual visitors.

## 🧪 Testing Example Usernames

Try these GitHub profiles to see the dashboard in action:

- `torvalds` - High activity, multiple languages
- `gaearon` - React ecosystem
- `tj` - Prolific Node.js contributor
- `sindresorhus` - Massive repository count
- `your-username` - Your own profile!

## 🔐 Security Considerations

- Usernames are validated on the server before any GitHub request
- The GitHub token is read only on the server
- Profile website links are limited to HTTP(S) URLs without embedded credentials
- Responses set `nosniff`, a referrer policy and a permissions policy, and refuse framing
- An enforced Content Security Policy limits resources to this origin and GitHub avatars. It still allows inline scripts and styles, which Next.js and the charts use. Tools that a host injects, such as a preview toolbar, are blocked
- Upstream work is bounded per server instance; individual visitors are not rate limited by the app

## 🚧 Potential Enhancements

- [ ] Read contributions through the GitHub GraphQL API, removing the dependency on the profile page's markup
- [ ] Profile comparison mode (side-by-side)
- [ ] Recent search history
- [ ] Advanced filtering (by year, language, organization)

## 📝 Environment Variables

### GitHub API Token (Recommended for Production)

```bash
# .env.local (never commit this file)
GITHUB_TOKEN=github_pat_your_token_here
```

**Why use a token?**

- **Without token:** 60 API requests/hour (very limited, ~2 searches)
- **With token:** 5,000 requests/hour (production-ready, hundreds of searches)

**Security Guarantees:**

- ✅ Token used **server-side only** (server rendering and Server Actions)
- ✅ Never sent to browser or exposed in client code
- ✅ Automatically excluded from git via `.gitignore`
- ✅ Optional - app works without it (degraded experience)

**Creating a Token:**

1. Go to GitHub Settings → Developer settings → Personal access tokens → [Fine-grained tokens](https://github.com/settings/personal-access-tokens/new)
2. Set an expiry date and keep repository access at **Public repositories** (read-only)
3. Add no permissions
4. Copy the token into `.env.local`

If you created a classic token with the `public_repo` scope, [revoke it](https://github.com/settings/tokens) and replace it. That scope grants write access to public repositories.

**For Deployment (Vercel/Netlify):**
Add `GITHUB_TOKEN` as an environment variable in your hosting platform's dashboard.

## 🤝 Contributing

This is a portfolio project. Feel free to fork and adapt for your own use cases.

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🙏 Acknowledgments

- GitHub REST API for data access
- Next.js team for the excellent App Router
- Tailwind CSS for rapid styling
- Vercel for deployment platform

---

**Built for recruiters and developers.**
