# Security Analysis Report: Instagram Unfollowers Tool

## Executive Summary

**Verdict**: This is a **browser extension/script for Instagram unfollowers management** that operates by making authenticated API calls to Instagram's GraphQL endpoints. The code is **moderately risky (Score: 6/10)** due to its automated interaction with Instagram's API, potential ToS violations, and data collection practices. While it doesn't appear to exfiltrate data to third parties, it performs automated actions that could lead to account suspension. The code reads authentication cookies, stores user data in localStorage, and makes programmatic unfollow requests.

---

## === 1. METADATA ===

- **Filename**: `Hh.md`
- **File Size**: 72,302 bytes
- **SHA256 Hash**: `0b6aca6e92644b61581f01db358b4ff7a231d751d3bc2b2ca9c509068a1d5800`
- **Bundle Type**: **Webpack** (evidence: module pattern `e={100:(e,t,n)=>{...}`, `n.d()`, `n.r()`, `n.n()` functions)
- **Primary Framework**: React/Preact 18.3.1 (module 763)
- **Application Type**: Instagram unfollowers automation tool

---

## === 2. BEAUTIFIED ORIGINAL ===

*Note: Due to file size (72KB minified), a full beautified version is provided separately. Key sections extracted below.*

### Key Module Structure:
- **Module 100**: CSS styles (inline stylesheet)
- **Module 314**: CSS-in-JS helper
- **Module 601**: CSS extraction helper
- **Module 763**: React/Preact library (v18.3.1)
- **Module 353**: CSS module loader
- **Module 72**: Style injection system
- **Module 659**: DOM style insertion
- **Module 540**: Style element creation
- **Module 56**: Nonce attribute handler
- **Module 825**: Style tag API
- **Module 113**: Style text transformation
- **Module 874**: NotSearching component
- **Module 43**: Searching component
- **Module 18**: SettingMenu component
- **Module 510**: Toast notification component
- **Module 138**: Toolbar component
- **Module 925**: Unfollowing component
- **Module 75**: Logo component
- **Module 523**: SettingIcon component
- **Module 724**: UserCheckIcon component
- **Module 327**: UserUncheckIcon component
- **Module 563**: Constants (Instagram hostname, timing configs)
- **Module 221**: Main application entry point
- **Module 135**: Utility functions (API calls, data processing)

---

## === 3. RENAMED (ANNOTATED) COPY ===

### Variable Renaming Suggestions (Top 50):

| Original | Suggested | Context |
|----------|-----------|---------|
| `e` | `moduleExports` | Module exports object |
| `t` | `module` | Module object |
| `n` | `require` | Require function |
| `r` | `result` | Function return value |
| `o` | `options` | Options/config object |
| `a` | `array` | Array variable |
| `l` | `list` | List/array |
| `i` | `index` | Index/counter |
| `u` | `user` | User data |
| `c` | `config` | Configuration |
| `s` | `state` | State object |
| `f` | `function` | Function reference |
| `_` | `component` | React component |
| `d` | `data` | Data object |
| `p` | `page` | Page number |
| `h` | `header` | Header data |
| `m` | `message` | Message/string |
| `v` | `value` | Value variable |
| `g` | `group` | Group/collection |
| `b` | `button` | Button element |
| `y` | `yield` | Generator yield |
| `w` | `window` | Window object |
| `E` | `Error` | Error object |
| `x` | `xhr` | XHR/fetch |
| `T` | `Type` | Type definition |
| `C` | `Component` | React component |
| `N` | `Node` | DOM node |
| `U` | `Update` | Update function |
| `O` | `Object` | Object reference |
| `P` | `Props` | Props object |
| `R` | `Response` | API response |
| `F` | `Filter` | Filter function |
| `L` | `List` | List/array |
| `A` | `Attribute` | DOM attribute |
| `M` | `Method` | HTTP method |
| `I` | `Input` | Input element |
| `D` | `Data` | Data object |
| `W` | `Wrapper` | Wrapper component |
| `j` | `json` | JSON data |
| `H` | `Handler` | Event handler |
| `B` | `Body` | Request body |
| `V` | `View` | View component |
| `z` | `zero` | Zero value |
| `G` | `Group` | Group object |
| `Y` | `Yield` | Generator yield |
| `q` | `query` | Query string |
| `$` | `selector` | CSS selector |
| `K` | `Key` | Key value |
| `J` | `Json` | JSON object |
| `Z` | `Zone` | Zone/area |

### Key Function Renames (from Module 135 - utilities):

```javascript
// Original: urlGenerator
// Suggested: generateInstagramGraphQLUrl
function urlGenerator(endCursor) {
  var userId = getCookie("ds_user_id");
  // Generates Instagram GraphQL query URL for fetching followers
}

// Original: unfollowUserUrlGenerator  
// Suggested: generateUnfollowEndpointUrl
function unfollowUserUrlGenerator(userId) {
  return "https://www.instagram.com/web/friendships/" + userId + "/unfollow/";
}

// Original: getCookie
// Suggested: readCookieValue
function getCookie(name) {
  // Reads cookie value from document.cookie
}

// Original: sleep
// Suggested: delayExecution
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

---

## === 4. SUSPICIOUS FINDINGS ===

| Type | Location | Snippet | Severity | Notes / Evidence |
|------|----------|---------|----------|------------------|
| **Cookie Reading** | Module 135, `getCookie()` | `document.cookie.split("; ".concat(e,"="))` | **High** | Reads `ds_user_id` and `csrftoken` cookies for authentication. These are session tokens. |
| **localStorage Usage** | Module 221, Module 43 | `localStorage.setItem(u.WHITELISTED_RESULTS_STORAGE_KEY, JSON.stringify(l))` | **Medium** | Stores whitelisted user data persistently. Key: `"iu_whitelisted-results"` |
| **Fetch API - Instagram GraphQL** | Module 221, scanning effect | `fetch(n).then((function(e){return e.json()}))` | **High** | Makes authenticated requests to Instagram GraphQL API. URL pattern: `https://www.instagram.com/graphql/query/?query_hash=3dec7e2c57367ef3da3d987d89f9dbc8&variables={...}` |
| **Fetch API - Unfollow Endpoint** | Module 221, unfollowing effect | `fetch((0,v.unfollowUserUrlGenerator)(n.id),{headers:{"x-csrftoken":e},method:"POST"})` | **High** | Sends POST requests to unfollow users. Endpoint: `https://www.instagram.com/web/friendships/{userId}/unfollow/` |
| **Automated Rate Limiting Bypass** | Module 221 | `sleep(Math.floor(Math.random()*(T.timeBetweenUnfollows-.7*T.timeBetweenUnfollows))+T.timeBetweenUnfollows)` | **Medium** | Implements randomized delays to avoid rate limiting. Configurable timing (default: 4s between unfollows, 5min after 5 unfollows). |
| **Hostname Validation** | Module 221, entry point | `location.hostname!==m.INSTAGRAM_HOSTNAME?alert("Can be used only on Instagram routes")` | **Low** | Checks if running on `www.instagram.com`. Prevents execution on other domains. |
| **DOM Manipulation** | Module 221 | `document.body.innerHTML=""` | **Medium** | Completely replaces page content. Could break page functionality if script fails. |
| **Clipboard Access** | Module 135, `copyListToClipboard()` | `navigator.clipboard.writeText(n)` | **Low** | Copies user list to clipboard. Requires clipboard-write permission. |
| **BeforeUnload Handler** | Module 221 | `window.addEventListener("beforeunload",t)` | **Low** | Warns user before leaving page during active process. |
| **Console Logging** | Multiple modules | `console.error(_)`, `console.info("Scan paused")` | **Low** | Debug logging. Could expose sensitive data in production. |
| **No External Data Exfiltration** | N/A | N/A | **N/A** | **GOOD**: No evidence of data being sent to third-party servers. All requests go to Instagram. |
| **No eval/dynamic code execution** | N/A | N/A | **N/A** | **GOOD**: No use of `eval()`, `new Function()`, or dynamic code execution. |
| **No WebSocket/EventSource** | N/A | N/A | **N/A** | **GOOD**: No WebSocket or Server-Sent Events connections. |
| **No Fingerprinting** | N/A | N/A | **N/A** | **GOOD**: No canvas fingerprinting, audio context, or device fingerprinting detected. |
| **No Third-Party Trackers** | N/A | N/A | **N/A** | **GOOD**: No Google Analytics, Facebook Pixel, Mixpanel, or other tracking libraries. |

---

## === 5. ENDPOINTS & NETWORK SUMMARY ===

### External Endpoints (Instagram API):

1. **GraphQL Query Endpoint** (Followers List)
   - **URL Pattern**: 
     ```
     https://www.instagram.com/graphql/query/?query_hash=3dec7e2c57367ef3da3d987d89f9dbc8&variables={"id":"{userId}","include_reel":"true","fetch_mutual":"false","first":"24","after":"{endCursor}"}
     ```
   - **Method**: GET
   - **Headers**: Default browser headers (includes cookies automatically)
   - **Purpose**: Fetches list of users being followed
   - **Pagination**: Uses `end_cursor` from `page_info.has_next_page`
   - **Call Site**: Module 221, scanning useEffect (line ~scanning effect)
   - **Risk**: **High** - Uses authenticated session, could be rate-limited or blocked

2. **Unfollow Endpoint**
   - **URL Pattern**: 
     ```
     https://www.instagram.com/web/friendships/{userId}/unfollow/
     ```
   - **Method**: POST
   - **Headers**: 
     ```javascript
     {
       "content-type": "application/x-www-form-urlencoded",
       "x-csrftoken": "{csrftoken from cookie}",
       "credentials": "include"
     }
     ```
   - **Purpose**: Unfollows a specific user
   - **Call Site**: Module 221, unfollowing useEffect
   - **Rate Limiting**: 
     - Default: 4 seconds between unfollows
     - After 5 unfollows: 5 minutes wait (300,000ms)
     - Randomized delays: ±30% variance
   - **Risk**: **High** - Automated actions violate Instagram ToS, could lead to account suspension

### Internal/Relative Endpoints:
- None (all requests are to Instagram's API)

### Query Parameters Analysis:
- **GraphQL variables** include:
  - `id`: User ID (from `ds_user_id` cookie) - **PII/Session Data**
  - `include_reel`: Boolean
  - `fetch_mutual`: Boolean  
  - `first`: Pagination limit (24)
  - `after`: Pagination cursor (optional)

---

## === 6. DATA-FLOW SOURCES & SINKS ===

### Data Sources (Where data comes from):

1. **Cookies** (`document.cookie`)
   - **Read by**: `getCookie()` function (Module 135)
   - **Cookies accessed**:
     - `ds_user_id` → Used in GraphQL query URL
     - `csrftoken` → Used in unfollow POST request headers
   - **Flows to**: 
     - Instagram GraphQL API (as URL parameter)
     - Instagram unfollow endpoint (as `x-csrftoken` header)

2. **localStorage**
   - **Key**: `"iu_whitelisted-results"` (from Module 563)
   - **Read by**: Main app initialization (Module 221)
   - **Written by**: Avatar click handler (Module 43, Searching component)
   - **Data format**: JSON array of user objects
   - **Flows to**: Application state (whitelisted users list)

3. **Instagram API Responses**
   - **Source**: GraphQL query endpoint
   - **Data structure**: 
     ```javascript
     {
       data: {
         user: {
           edge_follow: {
             count: number,
             page_info: { has_next_page: boolean, end_cursor: string },
             edges: [{ node: { id, username, full_name, profile_pic_url, is_verified, is_private, follows_viewer } }]
           }
         }
       }
     }
     ```
   - **Flows to**: 
     - Application state (`results` array)
     - localStorage (whitelisted subset)
     - Clipboard (when "Copy List" is clicked)

4. **User Input**
   - **Search bar**: Filters displayed users
   - **Checkboxes**: Filter options (non-followers, verified, private, etc.)
   - **Flows to**: Display filtering logic (Module 135, `getUsersForDisplay()`)

### Data Sinks (Where data goes):

1. **Instagram GraphQL API** (GET)
   - **Data sent**: User ID (from cookie), pagination cursor
   - **Purpose**: Fetch followers list

2. **Instagram Unfollow Endpoint** (POST)
   - **Data sent**: User ID to unfollow, CSRF token
   - **Purpose**: Unfollow user

3. **localStorage**
   - **Data stored**: Whitelisted user IDs/objects
   - **Purpose**: Persist user preferences

4. **Clipboard** (`navigator.clipboard.writeText()`)
   - **Data sent**: Sorted list of usernames (newline-separated)
   - **Purpose**: Allow user to copy list

5. **Console** (`console.error`, `console.info`)
   - **Data sent**: Error messages, debug info
   - **Purpose**: Debugging (should be removed in production)

### No External Data Exfiltration:
- ✅ No data sent to third-party servers
- ✅ No analytics/tracking endpoints
- ✅ All network traffic goes to Instagram only

---

## === 7. CONTROL-FLOW & CALL GRAPH SUMMARY ===

### Top-Level Module Interaction:

```
Main Entry (Module 221)
  ├── Checks hostname (must be www.instagram.com)
  ├── Clears document.body
  ├── Renders React app
  │
  ├── Toolbar Component (Module 138)
  │   ├── Logo (Module 75)
  │   ├── Search bar
  │   ├── Copy List button → copyListToClipboard() (Module 135)
  │   ├── Settings icon → SettingMenu (Module 18)
  │   └── Toggle checkboxes
  │
  ├── State Management (useState hooks)
  │   ├── App status: "initial" | "scanning" | "unfollowing"
  │   ├── Results array
  │   ├── Whitelisted results (from localStorage)
  │   ├── Selected results
  │   ├── Filter options
  │   └── Timing configs
  │
  ├── Scanning Effect (useEffect)
  │   ├── urlGenerator() → Instagram GraphQL URL
  │   ├── fetch() → Get followers list
  │   ├── Parse response → Update results
  │   ├── sleep() → Rate limiting delay
  │   └── Loop until has_next_page = false
  │
  ├── Unfollowing Effect (useEffect)
  │   ├── getCookie("csrftoken")
  │   ├── For each selected user:
  │   │   ├── unfollowUserUrlGenerator() → Unfollow URL
  │   │   ├── fetch(POST) → Unfollow request
  │   │   ├── sleep() → Delay between unfollows
  │   │   └── Update unfollowLog
  │   └── Sleep 5 minutes after every 5 unfollows
  │
  └── Component Rendering
      ├── NotSearching (Module 874) → "RUN" button
      ├── Searching (Module 43) → Results list, filters
      └── Unfollowing (Module 925) → Unfollow log

Utilities (Module 135)
  ├── urlGenerator() → Build GraphQL URL
  ├── unfollowUserUrlGenerator() → Build unfollow URL
  ├── getCookie() → Read cookie value
  ├── sleep() → Promise-based delay
  ├── getUsersForDisplay() → Filter users
  ├── getCurrentPageUnfollowers() → Pagination
  ├── copyListToClipboard() → Copy to clipboard
  └── getUnfollowLogForDisplay() → Filter log
```

### Top 10 Largest Functions (by complexity):

1. **`D()` (diff algorithm)** - Module 763 - React/Preact diffing (~200 lines)
2. **`j()` (DOM reconciliation)** - Module 763 - DOM update logic (~150 lines)
3. **Main app component** - Module 221 - Entire application (~100 lines)
4. **`O()` (reconciliation)** - Module 763 - Component reconciliation (~80 lines)
5. **`P()` (key matching)** - Module 763 - Key-based matching (~60 lines)
6. **Scanning useEffect** - Module 221 - API polling loop (~50 lines)
7. **Unfollowing useEffect** - Module 221 - Unfollow loop (~40 lines)
8. **Searching component** - Module 43 - Results display (~35 lines)
9. **`getUsersForDisplay()`** - Module 135 - Filtering logic (~30 lines)
10. **Toolbar component** - Module 138 - Header UI (~25 lines)

---

## === 8. RISK SCORE & RECOMMENDATIONS ===

### Risk Score: **6/10** (Moderate-High)

### Justification:

**Risk Factors (+):**
- ✅ **Automated API interactions** (violates Instagram ToS) - **+2 points**
- ✅ **Session token usage** (reads cookies, makes authenticated requests) - **+2 points**
- ✅ **Automated unfollow actions** (could lead to account suspension) - **+2 points**
- ✅ **Rate limiting bypass attempts** (randomized delays to avoid detection) - **+1 point**
- ✅ **localStorage data persistence** (stores user data) - **+0.5 points**
- ✅ **DOM manipulation** (replaces entire page content) - **+0.5 points**

**Mitigating Factors (-):**
- ✅ **No external data exfiltration** - **-1 point**
- ✅ **No eval/dynamic code execution** - **-0.5 points**
- ✅ **No fingerprinting/tracking** - **-0.5 points**
- ✅ **Hostname validation** (only runs on Instagram) - **-0.5 points**
- ✅ **User-initiated actions** (requires user to click "RUN" and select users) - **-0.5 points**

### Immediate Remediation Steps:

1. **⚠️ CRITICAL: Instagram ToS Violation**
   - **Issue**: Automated unfollowing violates Instagram's Terms of Service
   - **Risk**: Account suspension, IP ban
   - **Recommendation**: 
     - Add prominent warning to users about ToS violation
     - Consider making delays longer/more randomized
     - Implement "use at your own risk" disclaimer

2. **🔒 Security: Cookie Handling**
   - **Issue**: Reads sensitive session cookies
   - **Risk**: If script is compromised, cookies could be exfiltrated
   - **Recommendation**:
     - Ensure script is only loaded from trusted source
     - Consider using Content Security Policy (CSP) to restrict script sources
     - Add integrity checks (SRI) if served from CDN

3. **🛡️ Privacy: localStorage Data**
   - **Issue**: Stores user data persistently
   - **Risk**: Data persists across sessions, could be accessed by other scripts
   - **Recommendation**:
     - Encrypt sensitive data before storing
     - Add option to clear stored data
     - Use sessionStorage for temporary data instead

4. **🐛 Code Quality: Console Logging**
   - **Issue**: `console.error()` and `console.info()` in production
   - **Risk**: Exposes debug information, potential information leakage
   - **Recommendation**:
     - Remove or gate console logs behind debug flag
     - Use proper error handling instead of console.error

5. **⚡ Performance: DOM Manipulation**
   - **Issue**: `document.body.innerHTML = ""` clears entire page
   - **Risk**: If script fails, page is broken
   - **Recommendation**:
     - Use React portal to render in container instead of replacing body
     - Add error boundaries to prevent complete failure

6. **🔐 Rate Limiting: Configurable Delays**
   - **Issue**: Users can modify timing settings (could make delays too short)
   - **Risk**: Account suspension if delays are too aggressive
   - **Recommendation**:
     - Enforce minimum delay values
     - Add warnings when delays are below recommended thresholds
     - Consider hard-coding safe defaults

### Long-Term Recommendations:

1. **Add Error Recovery**: Implement retry logic with exponential backoff for API failures
2. **Add Progress Persistence**: Save scan progress to localStorage so users can resume
3. **Add Export Options**: Allow users to export data as JSON/CSV instead of just clipboard
4. **Add Rate Limit Detection**: Monitor API responses for rate limit errors and auto-pause
5. **Add User Consent**: Explicit consent dialog before starting automated actions
6. **Code Obfuscation**: Consider de-obfuscating for easier maintenance (current code is minified)

---

## === 9. ARTIFACTS & ATTACHMENTS ===

### Files Generated:
- `SECURITY_ANALYSIS_REPORT.md` (this file)
- Beautified source code: *See separate file `beautified_source.js` (if generated)*

### Machine-Readable JSON Summary:

```json
{
  "endpoints": [
    {
      "url": "https://www.instagram.com/graphql/query/",
      "method": "GET",
      "purpose": "Fetch followers list",
      "parameters": {
        "query_hash": "3dec7e2c57367ef3da3d987d89f9dbc8",
        "variables": {
          "id": "{{ds_user_id cookie}}",
          "include_reel": "true",
          "fetch_mutual": "false",
          "first": "24",
          "after": "{{end_cursor}}"
        }
      },
      "risk": "high",
      "authentication": "cookie-based"
    },
    {
      "url": "https://www.instagram.com/web/friendships/{userId}/unfollow/",
      "method": "POST",
      "purpose": "Unfollow user",
      "headers": {
        "content-type": "application/x-www-form-urlencoded",
        "x-csrftoken": "{{csrftoken cookie}}"
      },
      "risk": "high",
      "authentication": "cookie-based",
      "rate_limiting": {
        "default_delay": 4000,
        "after_5_actions": 300000,
        "randomization": "±30%"
      }
    }
  ],
  "suspicious_patterns": [
    {
      "type": "cookie_reading",
      "severity": "high",
      "cookies": ["ds_user_id", "csrftoken"],
      "purpose": "authentication"
    },
    {
      "type": "localStorage_usage",
      "severity": "medium",
      "key": "iu_whitelisted-results",
      "purpose": "persist_user_preferences"
    },
    {
      "type": "automated_api_calls",
      "severity": "high",
      "endpoints": ["graphql", "unfollow"],
      "purpose": "automate_instagram_actions"
    },
    {
      "type": "rate_limiting_bypass",
      "severity": "medium",
      "method": "randomized_delays",
      "purpose": "avoid_detection"
    }
  ],
  "renamed_map": {
    "e": "moduleExports",
    "t": "module",
    "n": "require",
    "r": "result",
    "o": "options",
    "urlGenerator": "generateInstagramGraphQLUrl",
    "unfollowUserUrlGenerator": "generateUnfollowEndpointUrl",
    "getCookie": "readCookieValue",
    "sleep": "delayExecution"
  },
  "risk_score": 6,
  "risk_factors": [
    "automated_api_interactions",
    "session_token_usage",
    "automated_unfollow_actions",
    "rate_limiting_bypass_attempts"
  ],
  "mitigating_factors": [
    "no_external_data_exfiltration",
    "no_eval_dynamic_code_execution",
    "no_fingerprinting_tracking",
    "hostname_validation",
    "user_initiated_actions"
  ],
  "data_sources": [
    "document.cookie",
    "localStorage",
    "instagram_api_responses",
    "user_input"
  ],
  "data_sinks": [
    "instagram_graphql_api",
    "instagram_unfollow_endpoint",
    "localStorage",
    "clipboard",
    "console"
  ],
  "bundle_type": "webpack",
  "framework": "react/preact_18.3.1",
  "file_size_bytes": 72302,
  "sha256": "0b6aca6e92644b61581f01db358b4ff7a231d751d3bc2b2ca9c509068a1d5800"
}
```

---

## Additional Notes

### Safe Execution Environment:

If you need to run this code for analysis:

```bash
# Use a sandboxed browser environment
# Option 1: Headless Chrome with Puppeteer
npx puppeteer --headless --no-sandbox

# Option 2: Isolated browser profile
# Create a separate Chrome profile for testing

# Option 3: Browser extension development mode
# Load as unpacked extension in Chrome DevTools
```

### Legal Disclaimer:

This tool appears designed to automate Instagram interactions, which likely violates Instagram's Terms of Service. Users should be aware that:
- Automated actions can result in account suspension
- Instagram actively detects and blocks automation tools
- Use of such tools is at the user's own risk

---

**Report Generated**: $(date)
**Analyzer Version**: Security Analysis v1.0
**Analysis Method**: Static code analysis, pattern matching, data-flow tracing

