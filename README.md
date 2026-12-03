# GitScope — GitHub Developer Insights

A production-ready GitHub developer insights dashboard built with Next.js 15, TypeScript, and Tailwind CSS. GitScope transforms public GitHub API data into meaningful insights for recruiters and developers.

![GitScope dashboard](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)

## ✨ Features

### Core Analytics

- **Profile Overview**: Display user avatar, bio, followers, following, and account age
- **Contribution Calendar**: GitHub's real 12-month public contribution calendar, readable by keyboard (one Tab stop, arrow keys between days) and by tap
- **Language Distribution**: Donut chart showing programming language usage across repositories
- **Repository Insights**: Sortable, searchable table with star/fork counts and activity status
- **Activity Score**: Composite metric based on contributions, stars, and recent activity

### User Experience

- **Server-Side Rendering**: Fast initial page loads with Next.js App Router
- **Skeleton Loaders**: Professional loading states (no spinners)
- **Error Handling**: Graceful error messages with retry functionality
- **Responsive Design**: Mobile-first, fully responsive across all devices
- **Accessibility**: Keyboard navigation and ARIA labels throughout
- **Empty States**: Meaningful placeholders for new/inactive profiles

### Technical Excellence

- **Type Safety**: Full TypeScript coverage with strict mode
- **Clean Architecture**: Separation of concerns (API → Transformers → Components)
- **Performance**: Server Components for data fetching, Client Components only where needed
- **Caching**: 1-hour revalidation with Next.js cache
- **Error Boundaries**: Production-grade error handling
- **SEO Optimized**: Semantic HTML and meta tags

## 🏗️ Architecture

```
app/
├── actions/
│   └── github.ts          # Server Actions for data fetching
├── components/
│   ├── ProfileCard.tsx     # User profile display
│   ├── ContributionChart.tsx  # Heatmap visualization
│   ├── LanguageChart.tsx   # Donut chart with legend
│   ├── RepoTable.tsx       # Filterable repository table
│   ├── ActivityScore.tsx   # Activity metrics
│   ├── ErrorDisplay.tsx    # Error states
│   └── Skeletons.tsx       # Loading skeletons
├── lib/
│   ├── github-api.ts       # GitHub API client with error handling
│   └── transformers.ts     # Data transformation logic
├── types/
│   └── github.ts           # TypeScript type definitions
├── globals.css             # Global styles and design tokens
├── layout.tsx              # Root layout with fonts
└── page.tsx                # Main dashboard page
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20.9+ and npm/yarn/pnpm
- GitHub account (for API testing)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd github-analytics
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

## 🎨 Design Philosophy

This dashboard follows a **refined data-visualization aesthetic** inspired by professional financial terminals:

- **Typography**: Custom font stack (Syne for display, IBM Plex Mono for data)
- **Color Palette**: Dark-first theme with neon accent (#00ff88) for emphasis
- **Layout**: Generous spacing, clear hierarchy, asymmetric grids
- **Animations**: Subtle fade-ins and slide-ups for progressive disclosure
- **Data Density**: High information density without clutter

## 🔧 Key Technical Decisions

### 1. Server Components First

All data fetching happens server-side for better performance and SEO. Client components are only used for interactivity (charts, filters).

### 2. Progressive Enhancement

The app works without JavaScript for initial load, with enhanced functionality when JS is available.

### 3. Data Transformation Layer

Raw GitHub API responses are transformed server-side into UI-ready data structures, minimizing client payload.

### 4. Contribution Data, with a Labelled Fallback

GitHub's REST API doesn't expose contribution counts, so GitScope reads the public calendar GitHub renders for every profile (`github.com/users/<username>/contributions`, cached for an hour) and uses its exact daily counts and intensity levels.

That page isn't a formal API. If it can't be fetched or parsed, the chart falls back to the dates the user's public repositories were last updated, and says so: its title changes to "Public Repository Activity" and a note explains what the cells represent. An estimate is never presented as GitHub's count.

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

## 📊 Activity Score Calculation

The activity score (0-100) is a composite metric:

- **40 points**: Contribution frequency (total contributions / 500 \* 40)
- **30 points**: Community impact (total stars / 100 \* 30)
- **30 points**: Recent activity (active repos / 10 \* 30)

**Note**: This is an engagement metric, not a talent rating.

## 🎯 Performance Optimizations

- Image optimization with Next.js `<Image>` component
- Code splitting via dynamic imports
- Memoization in expensive calculations
- Debounced search input
- Virtualized lists for large datasets (repository table)
- CSS containment for animation performance

## 🔐 Security Considerations

- Usernames are validated on the server before any GitHub request
- The GitHub token is read only on the server
- Profile website links are limited to HTTP(S) URLs without embedded credentials
- Responses set `nosniff`, a referrer policy and a permissions policy, and refuse framing
- A Content Security Policy runs in report-only mode: violations appear in the browser console and nothing is blocked
- Upstream work is bounded per server instance; individual visitors are not rate limited by the app

## 🚧 Potential Enhancements

- [ ] Read contributions through the GitHub GraphQL API, removing the dependency on the profile page's markup
- [ ] Profile comparison mode (side-by-side)
- [ ] Recent search history (localStorage)
- [ ] Export to PDF functionality
- [ ] Dark/Light theme toggle
- [ ] OAuth login for personalized dashboard
- [ ] Follow/Watch tracking
- [ ] Advanced filtering (by year, language, org)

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

- ✅ Token used **server-side only** (Server Components, Server Actions)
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

This is a portfolio project demonstrating production-ready code practices. Feel free to fork and adapt for your own use cases.

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🙏 Acknowledgments

- GitHub REST API for data access
- Next.js team for the excellent App Router
- Tailwind CSS for rapid styling
- Vercel for deployment platform

---

**Built with ❤️ for recruiters and developers who value clean code and thoughtful UX.**
