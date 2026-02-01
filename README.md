# TTags - Tealium iQ Automation Tool

A Chrome extension for automated website tagging using Tealium iQ with SDR (Solution Design Reference) matching and Adobe Analytics support.

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Usage Guide](#usage-guide)
- [Architecture](#architecture)
- [Code Structure](#code-structure)
- [SDR Matching System](#sdr-matching-system)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Development](#development)
- [Troubleshooting](#troubleshooting)

---

## Features

### Core Functionality
- **Tealium utag.js Injection** - Inject Tealium into any website, bypassing CSP restrictions
- **SDR Import** - Parse Excel/CSV Solution Design Reference files
- **Auto-Enrich** - Automatically tag click events based on SDR rules
- **SDR Matching** - Intelligent pattern-based matching of DOM elements to events
- **Real-time Reporting** - Live stats on tags fired, match rates, and SDR coverage
- **Tag Monitoring** - Intercept and view all utag.link/utag.view calls

### Supported Event Types
| Event Type | Detection Method |
|------------|------------------|
| PDF Download | File extension (.pdf, .doc, .xlsx, etc.) |
| Exit Link | External URL detection |
| Video Tracking | video tag, YouTube/Vimeo iframes |
| Social Share | Social media URLs and classes |
| Accordion Click | Accordion/FAQ class patterns |
| Form Submit | Form element detection |
| Navigation | Nav/header region detection |
| CTA Click | Button/CTA class patterns |
| Generic Click | Fallback for unmatched elements |

---

## Installation

### From Source
```bash
# Clone the repository
git clone <repo-url>
cd ttags

# Install dependencies
npm install

# Build the extension
npm run build

# The extension will be in the /dist folder
```

### Load in Chrome
1. Open Chrome and go to `chrome://extensions`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked"
4. Select the `/dist` folder

---

## Usage Guide

### Step 1: Configure Tealium
1. Open the extension popup
2. Enter your Tealium credentials:
   - **Account Name**: e.g., `my-company`
   - **Profile Name**: e.g., `main`
   - **Environment**: dev, qa, or prod
3. Click "Inject Tealium"

### Step 2: Import SDR
1. Go to the **Tagging** tab
2. Click "Import CSV/Excel"
3. Select your SDR file
4. Verify variables and events are loaded

### Step 3: Enable Auto-Enrich
1. Ensure Tealium is injected and SDR is loaded
2. Toggle "Auto-Enrich" to ON
3. The extension will now automatically tag clicks

### Step 4: Monitor Tags
- View real-time stats in the "Tagging Report" section
- Expand "Tag History" to see individual tag fires
- Check "Untagged Elements" for SDR gaps

---

## Architecture

### Extension Structure (Manifest V3)

```
+-------------------------------------------------------------+
|                      Chrome Extension                        |
+-------------------------------------------------------------+
|                                                              |
|  +-----------+    +-----------+    +-----------------+       |
|  |   Popup   |    | Background|    | Content Script  |       |
|  |  (React)  |<-->|  (Service |<-->|  (ISOLATED)     |       |
|  |           |    |   Worker) |    |                 |       |
|  +-----------+    +-----------+    +--------+--------+       |
|                                             |                |
|                                    CustomEvent Bridge        |
|                                             |                |
|                                   +---------v--------+       |
|                                   |   Page Script    |       |
|                                   |   (MAIN world)   |       |
|                                   |   - utag access  |       |
|                                   +------------------+       |
|                                                              |
+-------------------------------------------------------------+
```

### Communication Flow
1. **Popup -> Content Script**: `chrome.runtime.sendMessage`
2. **Content Script -> Page Script**: `CustomEvent('ttags-to-page')`
3. **Page Script -> Content Script**: `CustomEvent('ttags-from-page')`

### Why This Architecture?
- Content scripts run in an **ISOLATED** world (no access to `window.utag`)
- Page scripts run in **MAIN** world (can access page's JavaScript)
- CustomEvent bridge allows safe communication between worlds
- Service worker handles privileged Chrome APIs

---

## Code Structure

```
src/
├── background/                    # Service Worker
│   └── index.ts                   # Chrome API handlers, page script injection
│
├── content/                       # Content Scripts (ISOLATED world)
│   ├── index.ts                   # Main message handler
│   ├── scanner/
│   │   └── PageScanner.ts         # DOM element scanning
│   ├── picker/
│   │   └── ElementPicker.ts       # Interactive element picker
│   ├── overlay/
│   │   └── ElementHighlighter.ts  # Visual element highlighting
│   └── tealium/
│       ├── TealiumService.ts      # Tealium injection & tag firing
│       └── AutoEnrichService.ts   # Auto-tagging on clicks
│
├── core/                          # Business Logic
│   ├── extractors/
│   │   └── DataExtractor.ts       # Variable value extraction
│   ├── generators/
│   │   ├── DataLayerGenerator.ts
│   │   ├── EventTrackingGenerator.ts
│   │   ├── LoadRuleGenerator.ts
│   │   └── VariableGenerator.ts
│   ├── matching/
│   │   └── SDRMatcherService.ts   # Element-to-SDR matching engine
│   └── parsers/
│       ├── SolutionDesignParser.ts  # CSV/Excel parser
│       └── SDRMatrixParser.ts       # Matrix-style SDR parser
│
├── popup/                         # React UI
│   ├── App.tsx                    # Main app with tabs
│   ├── main.tsx                   # Entry point
│   ├── components/
│   │   ├── common/                # Shared UI components
│   │   │   ├── Badge/
│   │   │   ├── Button/
│   │   │   ├── Checkbox/
│   │   │   ├── CodeBlock/
│   │   │   ├── Input/
│   │   │   ├── Select/
│   │   │   ├── Tabs/
│   │   │   └── Toast/
│   │   ├── layout/
│   │   │   ├── Header/            # App header with status
│   │   │   └── ConfigPanel/       # Tealium config form
│   │   ├── scanner/
│   │   │   └── ScannerPanel/      # Page scanning UI
│   │   ├── tagging/
│   │   │   ├── TaggingPanel/      # Main tagging controls
│   │   │   └── ReportPanel/       # Tagging stats & report
│   │   └── export/
│   │       └── ExportPanel/       # Code export UI
│   └── stores/                    # Zustand State Management
│       ├── configStore.ts         # Tealium config (persisted)
│       ├── scannerStore.ts        # Scan results
│       ├── taggingStore.ts        # SDR & tagging state (persisted)
│       └── uiStore.ts             # UI state
│
└── shared/                        # Shared Utilities
    ├── types/
    │   └── index.ts               # All TypeScript types
    ├── messaging/
    │   └── index.ts               # Message helpers
    ├── constants/
    │   └── index.ts               # App constants
    └── utils/
        └── index.ts               # Utility functions
```

---

## SDR Matching System

### How It Works

The `SDRMatcherService` dynamically generates match rules from your SDR events:

```typescript
// Example: SDR has event "pdf_download"
// System auto-generates rules:
{
  eventName: 'pdf_download',
  conditions: [
    { type: 'fileExtension', value: 'pdf|doc|xlsx', operator: 'regex' }
  ],
  priority: 100
}
```

### Match Priority
Higher priority rules are checked first:
| Priority | Event Type |
|----------|------------|
| 100 | PDF Download |
| 95 | Video Tracking |
| 90 | Exit Link |
| 85 | Social Share |
| 80 | Form Submit |
| 75 | Accordion Click |
| 70 | Search |
| 65 | CTA Click |
| 60 | Navigation |
| 10 | Generic Link (fallback) |

### Condition Types
| Type | Matches Against |
|------|-----------------|
| `text` | Element text content |
| `href` | Link URL |
| `class` | CSS classes |
| `id` | Element ID |
| `tagName` | HTML tag (a, button, etc.) |
| `fileExtension` | File extension in href |
| `urlPattern` | Regex against href |
| `dataAttribute` | data-* attributes |
| `ariaLabel` | aria-label attribute |
| `region` | Page region (header, footer, nav) |
| `elementType` | Our element type (link, button, form) |

### Match Score
Each match gets a score (0-100) based on:
- Number of conditions matched
- Weight of condition types (more specific = higher weight)
- Rule priority

If score < `minMatchScore` (default: 30), fallback is used.

---

## API Reference

### Content Script Messages

Send messages using:
```typescript
import { sendToContentScript } from '@shared/messaging';

const response = await sendToContentScript('MESSAGE_TYPE', payload);
```

#### Available Messages

| Message | Payload | Response |
|---------|---------|----------|
| `INJECT_TEALIUM` | `{ account, profile, environment }` | `{ success, status }` |
| `GET_TEALIUM_STATUS` | `{}` | `{ status, existingTealium, utagData }` |
| `FIRE_TAG` | `{ method, data, eventName }` | `{ success, tag }` |
| `START_AUTO_ENRICH` | `{ solutionDesign }` | `{ success }` |
| `STOP_AUTO_ENRICH` | `{}` | `{ success }` |
| `GET_TAGGING_REPORT` | `{}` | `{ success, report }` |
| `SCAN_PAGE` | `{ options }` | `{ results }` |
| `START_PICKER` | `{}` | `{ status }` |
| `STOP_PICKER` | `{}` | `{ status }` |
| `START_MONITORING` | `{}` | `{ status }` |
| `STOP_MONITORING` | `{}` | `{ status }` |

---

## Testing

### Manual Testing Steps

1. **Load Extension**
   - Build: `npm run build`
   - Load in Chrome: `chrome://extensions` -> Load unpacked

2. **Test Injection**
   - Go to any website
   - Open extension, enter Tealium config
   - Click "Inject Tealium"
   - Open browser console, type `utag` - should be defined

3. **Test SDR Import**
   - Prepare SDR file (Excel/CSV) with columns:
     - Variable Name, Description, Data Type, Sample Value, Adobe eVar, Adobe Prop
   - Import file in Tagging tab
   - Verify variables and events count

4. **Test Auto-Enrich**
   - Enable Auto-Enrich toggle
   - Click elements on page
   - Check console for "TTags: Matched and fired:" logs
   - View Tagging Report for stats

5. **Verify Tag Firing**
   - Open Network tab, filter by "b/ss" (Adobe) or beacon URL
   - Click elements
   - Verify correct eVars/props in requests

### Expected Console Logs
```
TTags: Content script loaded
TTags: Auto-enrich started with SDR matching
TTags: SDR has X variables and Y events
TTags: Generated Z match rules
TTags: Matched and fired: pdf_download Score: 90
TTags: Variables: {page_name: "...", link_text: "...", ...}
```

---

## Development

### Prerequisites
- Node.js 18+
- npm 9+

### Commands
```bash
npm install       # Install dependencies
npm run dev       # Development mode (popup only)
npm run build     # Production build
npm run lint      # Run ESLint
npm run format    # Format with Prettier
```

### Tech Stack
- **React 18** - UI framework
- **TypeScript 5.3** - Type safety
- **Zustand 4.4** - State management
- **Tailwind CSS** - Styling
- **Vite 5.0** - Build tool
- **XLSX 0.18** - Excel parsing

### Adding New Event Types

1. Update `SDRMatcherService.createRulesForEvent()`:
```typescript
// In src/core/matching/SDRMatcherService.ts
if (eventName.includes('my_new_event')) {
  rules.push({
    id: generateId('rule'),
    eventId: event.id,
    eventName: event.name,
    priority: 85, // Set appropriate priority
    conditions: [
      { type: 'class', value: 'my-pattern', operator: 'contains' }
    ],
    isEnabled: true,
  });
}
```

2. Add variable extraction in `AutoEnrichService` if needed

### Adding New Variable Sources

Update `DataExtractor.extractVariableValue()`:
```typescript
case 'myNewSource':
  return getValueFromNewSource(config);
```

---

## Troubleshooting

### Extension Not Working
- Check if content script is injected: Look for "TTags: Content script loaded" in console
- Verify tab has completed loading before opening popup

### Tealium Not Injecting
- Check for CSP errors in console
- Verify account/profile/environment are correct
- Try refreshing the page and re-injecting

### Auto-Enrich Not Firing
- Ensure both SDR is loaded AND Tealium is injected
- Check browser console for match logs
- Verify SDR has events defined (not just variables)

### Tags Not Appearing in Analytics
- Verify Adobe Analytics tag is configured in Tealium
- Check if variables are mapped correctly in Tealium
- Use browser Network tab to verify beacon requests

### SDR Import Failing
- Ensure file is valid Excel (.xlsx) or CSV
- Check column headers match expected patterns
- Try the legacy parser if matrix parser fails

---

## State Persistence

The extension persists the following across popup close/reopen:

| State | Storage |
|-------|---------|
| Tealium Config | localStorage (Zustand) |
| SDR (Solution Design) | localStorage (Zustand) |
| Auto-Enrich Enabled | localStorage (Zustand) |
| Theme Preference | localStorage (Zustand) |

**Note**: Tag history and scan results are session-only.

---

## License

MIT License - See LICENSE file for details.

---

## Version History

### v1.0.0
- Initial release
- Tealium injection with CSP bypass
- SDR Excel/CSV parsing
- Auto-Enrich with SDR matching
- Real-time tagging report
- Adobe Analytics variable mapping
