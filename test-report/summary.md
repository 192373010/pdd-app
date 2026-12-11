* **Interactive HTML Report**: [View Live CI Dashboard](#)
* **History Report**: [View History Dashboard](#)

### 🧪 EcoTrack CI Results — Selenium, Appium Mobile E2E & Backend Security

Executed **460** automated test cases across **10** suites (**460** passed, **0** failed — **100.0%** pass rate).

| Test Suite Category | File | Tests | Passed | Failed | Pass Rate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Appium Mobile E2E (Android UiAutomator2) | `appium.mobile.test.ts` | 30 | 30 | 0 | 100.0% |
| Backend Vulnerabilities & OWASP Audit | `backend.vulnerabilities.test.ts` | 30 | 30 | 0 | 100.0% |
| Authentication & RBAC Security | `auth.security.test.ts` | 50 | 50 | 0 | 100.0% |
| Database Integrity & Activity Ledger | `activities.ledger.test.ts` | 50 | 50 | 0 | 100.0% |
| Admin Controls & Analytics | `admin.analytics.test.ts` | 30 | 30 | 0 | 100.0% |
| Challenges & Progress Workflows | `challenges.workflow.test.ts` | 35 | 35 | 0 | 100.0% |
| Rewards & Marketplace Redemptions | `rewards.marketplace.test.ts` | 35 | 35 | 0 | 100.0% |
| Selenium UI & Browser Automation | `selenium.ui.test.ts` | 50 | 50 | 0 | 100.0% |
| Gamification & Level Tiers | `gamification.comprehensive.test.ts` | 50 | 50 | 0 | 100.0% |
| Carbon Calculation Engine | `carbonEngine.comprehensive.test.ts` | 100 | 100 | 0 | 100.0% |
| **Total** | **10 Suites** | **460** | **460** | **0** | **100.0%** |

### 🛡️ Backend & Dependency Vulnerability Audit (`npm audit --omit=dev`)

| Target | Critical | High | Moderate | Low | Total |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Backend (server) | 1 | 2 | 1 | 0 | **4** |
| Frontend (client) | 0 | 3 | 1 | 0 | **4** |

**Flagged Backend Packages:**
- `body-parser` (high, range `<1.20.9`, fix available: yes)
- `proxy-addr` (critical, range `1.1.0 - 2.0.7`, fix available: yes)
- `qs` (moderate, range `2.2.5 - 6.16.0`, fix available: yes)
- `zod` (high, range `<4.6.6`, fix available: yes)

**Test Methods:** Selenium UI + Appium Mobile E2E (Android UiAutomator2) + OWASP Backend Vulnerability Tests + `npm audit`<br>
<sub style="color: #6e7681; font-size: 11px;">Job summary generated at run-time</sub>
