<p align="center">
  <img src="public/icons/icon128.svg" alt="TTags Logo" width="80" height="80" />
</p>

<h1 align="center">TTags</h1>

<p align="center">
  <strong>Enterprise-Grade Tealium iQ Automation Platform</strong>
</p>

<p align="center">
  A Chrome extension that automates website tagging using Tealium iQ, powered by intelligent SDR (Solution Design Reference) matching with full Adobe Analytics support. Scan any page, match elements to your SDR, fire tags automatically, and get real-time coverage reports &mdash; all without writing a single line of code.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue" alt="Version" />
  <img src="https://img.shields.io/badge/manifest-v3-green" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/chrome-%3E%3D88-yellow" alt="Chrome 88+" />
  <img src="https://img.shields.io/badge/license-MIT-gray" alt="MIT License" />
  <img src="https://img.shields.io/badge/typescript-5.3-blue" alt="TypeScript" />
  <img src="https://img.shields.io/badge/react-18.2-61DAFB" alt="React 18" />
</p>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Core Systems](#core-systems)
  - [SDR Matching Engine](#1-sdr-matching-engine)
  - [Auto-Enrich Service](#2-auto-enrich-service)
  - [DOM Scanner](#3-dom-scanner)
  - [Tealium Service](#4-tealium-service)
  - [Code Generators](#5-code-generators)
  - [SDR Parser](#6-sdr-parser)
  - [Real-Time Reporting](#7-real-time-reporting)
- [State Management](#state-management)
- [Messaging Protocol](#messaging-protocol)
- [Build System](#build-system)
- [Usage Guide](#usage-guide)
- [Testing](#testing)
- [Extending TTags](#extending-ttags)
- [Security Model](#security-model)
- [Troubleshooting](#troubleshooting)
- [Version History](#version-history)
- [License](#license)

---

## Overview

**TTags** bridges the gap between Solution Design References (SDRs) and live website implementations. In enterprise analytics workflows, teams maintain SDR spreadsheets that define what events should fire, which variables should be captured, and how they map to Adobe Analytics eVars, props, and events. Traditionally, implementing these requires manual JavaScript development and QA cycles.

TTags eliminates this by:

1. **Parsing your SDR** directly from Excel/CSV files
2. **Scanning any web page** to detect interactive elements (buttons, links, forms, videos, CTAs)
3. **Automatically matching** each element to the correct SDR event using pattern-based rules
4. **Firing Tealium tags** (`utag.link` / `utag.view`) with the correct variable mappings in real-time
5. **Reporting coverage** so you know exactly which SDR events are implemented and which have gaps

---

## Key Features

### Intelligent SDR Matching
Pattern-based matching engine that dynamically generates rules from your SDR event definitions. Supports 13 condition types, 7 match operators, and weighted confidence scoring with configurable thresholds.

### Zero-Config Auto-Tagging
Toggle Auto-Enrich and every user interaction is automatically matched to the correct SDR event, enriched with the right variables, and fired through Tealium &mdash; no manual tagging code required.

### CSP-Bypass Tealium Injection
Inject `utag.js` into any website regardless of Content Security Policy restrictions. Uses Chrome's `scripting` API to execute in the MAIN world, giving full access to the page's JavaScript context.

### Real-Time Coverage Reporting
Live dashboard showing tagged vs. untagged elements, SDR event coverage percentages, variable utilization, Adobe event distribution, and flagged elements that need SDR review.

### Multi-Format SDR Import
Parse standard columnar SDR files and matrix-style SDR spreadsheets. Auto-detects column mappings, infers variable sources from naming patterns, and generates event definitions from variable types.

### Supported Event Types

| Event Type | Priority | Detection Method |
|:-----------|:--------:|:-----------------|
| PDF/Document Download | 100 | File extension matching (`.pdf`, `.doc`, `.xlsx`, `.ppt`, `.zip`, `.csv`) |
| Video Tracking | 95 | `<video>` tags, YouTube/Vimeo/Wistia iframe detection |
| Exit Link | 90 | External hostname comparison against current domain |
| Social Share | 85 | Social media URL patterns and CSS class detection |
| Form Submit | 80 | `<form>` element and submit event interception |
| Accordion / FAQ | 75 | Accordion, collapse, FAQ, toggle CSS patterns |
| Site Search | 70 | Search input, query parameter, and search class detection |
| CTA Click | 65 | Button/CTA class patterns, `[data-cta]` attributes |
| Navigation | 60 | Nav, header, footer, sidebar region detection |
| Generic Link Click | 10 | Fallback for any unmatched interactive element |

---

## Quick Start

### Prerequisites

- **Node.js** 18.0 or higher
- **npm** 9.0 or higher
- **Google Chrome** 88 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/saurabhwebdev/ttags.git
cd ttags

# Install dependencies
npm install

# Build the extension (TypeScript check + Vite build + esbuild content scripts)
npm run build
```

### Load in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `dist/` folder from the project root
5. The TTags icon will appear in your Chrome toolbar

---

## Architecture

TTags follows Chrome Manifest V3 architecture with a dual-world execution model to access page-level JavaScript (`window.utag`) while maintaining security isolation.

### High-Level Architecture

```
+------------------------------------------------------------------+
|                     TTags Chrome Extension                         |
+------------------------------------------------------------------+
|                                                                    |
|  +------------------+    +------------------+                      |
|  |   Popup UI       |    |   Background     |                      |
|  |   (React 18)     |    |   (Service       |                      |
|  |                  |    |    Worker)        |                      |
|  |  - Tagging Tab   |    |                  |                      |
|  |  - Scanner Tab   |    |  - Lifecycle     |                      |
|  |  - Export Tab    |    |  - Script inject |                      |
|  |  - Settings Tab  |    |  - Chrome APIs   |                      |
|  +--------+---------+    +--------+---------+                      |
|           |                       |                                |
|     chrome.tabs              chrome.scripting                      |
|     .sendMessage             .executeScript                        |
|           |                       |                                |
|  +--------v-----------------------v---------+                      |
|  |          Content Script (ISOLATED world) |                      |
|  |                                          |                      |
|  |  +-------------+  +------------------+   |                      |
|  |  | PageScanner |  | TealiumService   |   |                      |
|  |  +-------------+  +------------------+   |                      |
|  |  +-------------+  +------------------+   |                      |
|  |  | ElementPicker|  | AutoEnrichService|   |                      |
|  |  +-------------+  +------------------+   |                      |
|  |  +-------------------+                   |                      |
|  |  | ElementHighlighter|                   |                      |
|  |  +-------------------+                   |                      |
|  +-------------------+-----------------------+                     |
|                      |                                             |
|            CustomEvent Bridge                                      |
|         ('ttags-to-page' / 'ttags-from-page')                     |
|                      |                                             |
|  +-------------------v-----------------------+                     |
|  |          Page Script (MAIN world)         |                     |
|  |                                           |                     |
|  |  - window.utag access                     |                     |
|  |  - utag.link() / utag.view() execution    |                     |
|  |  - utag_data read/write                   |                     |
|  |  - Tag monitoring & interception          |                     |
|  +-------------------------------------------+                     |
|                                                                    |
+------------------------------------------------------------------+
```

### Why Dual-World Execution?

Chrome extensions enforce **world isolation** as a security boundary:

| World | Access | TTags Usage |
|:------|:-------|:------------|
| **ISOLATED** | Extension APIs, DOM manipulation, no access to `window.*` page globals | Content scripts: scanning, highlighting, message handling |
| **MAIN** | Full access to `window.*`, page JavaScript, `utag` global | Page script: Tealium injection, tag firing, data layer management |

The **CustomEvent bridge** provides a typed, async request-response protocol between the two worlds. Each message carries a `requestId` for response correlation and a `timeout` for reliability.

### Communication Flows

```
User clicks "Inject Tealium"
  Popup  --chrome.tabs.sendMessage-->  Content Script
  Content Script  --CustomEvent('ttags-to-page')-->  Page Script
  Page Script creates <script> tag, loads utag.js
  Page Script  --CustomEvent('ttags-from-page')-->  Content Script
  Content Script  --sendResponse-->  Popup
  Popup updates UI: "Connected"
```

```
User clicks element with Auto-Enrich ON
  AutoEnrichService catches click event
  SDRMatcherService evaluates element against all rules
  Best match selected (highest score above threshold)
  Variables extracted per SDR definitions
  Content Script  --CustomEvent('ttags-to-page')-->  Page Script
  Page Script calls utag.link(data)
  Report updated with match result
```

---

## Technology Stack

### Why These Technologies?

| Technology | Version | Purpose | Why We Chose It |
|:-----------|:--------|:--------|:----------------|
| **React** | 18.2 | Popup UI framework | Component model fits extension popup architecture. Concurrent features enable smooth re-renders during rapid state changes from tag firing. |
| **TypeScript** | 5.3 | Type safety across all layers | 60+ interfaces ensure type safety across popup, content script, background worker, and shared modules. Catches messaging contract violations at compile time. |
| **Zustand** | 4.4 | State management | Minimal boilerplate (vs. Redux), built-in persistence middleware for Chrome extension storage, and excellent TypeScript inference. Each store is ~100 lines vs ~300 with Redux. |
| **Vite** | 5.0 | Popup bundling | Sub-second HMR for popup development. Tree-shaking eliminates dead code. Plugin system enables custom manifest/icon copying. |
| **esbuild** | 0.27 | Content/background script bundling | Content scripts need IIFE format (not ESM). esbuild produces optimized IIFE bundles targeting Chrome 88+ in milliseconds. Handles path aliases and `?raw` imports for inline page scripts. |
| **Tailwind CSS** | 3.4 | Utility-first styling | Consistent design system with custom palettes (primary, secondary, success, warning, error). Dark mode via class strategy. Purged CSS keeps popup stylesheet under 30KB. |
| **XLSX** | 0.18 | SDR file parsing | Reads `.xlsx`, `.xls`, and `.csv` files. Handles complex enterprise SDR spreadsheets with multiple sheets, merged cells, and varied column layouts. |
| **Lucide React** | 0.309 | Icon library | Tree-shakeable SVG icons. Only bundled icons are included in the final build. Consistent visual language across all UI components. |
| **clsx** | 2.1 | Class name composition | Conditional class joining for Tailwind's utility-first approach. Simpler than classnames, zero dependencies. |

### Build Pipeline

```
npm run build
    |
    +--> tsc                          # TypeScript type checking (strict mode)
    |
    +--> vite build                   # Bundle popup (React + CSS)
    |    |
    |    +--> @vitejs/plugin-react    # JSX transform
    |    +--> Tailwind CSS            # Utility class processing
    |    +--> Rollup                  # Code splitting + tree shaking
    |    +--> copyFilesPlugin         # Copy manifest.json, icons, content.css
    |
    +--> scripts/build-content.cjs    # Bundle content + background scripts
         |
         +--> esbuild (content)       # IIFE bundle, Chrome 88 target, minified
         +--> esbuild (background)    # IIFE bundle for service worker
         +--> rawPlugin               # Inlines page script as string via ?raw imports
```

**Output Structure:**

```
dist/
├── manifest.json              # Chrome extension manifest (MV3)
├── popup/
│   ├── index.html             # Popup entry point
│   ├── popup.js               # React bundle
│   ├── chunks/                # Code-split chunks
│   └── style.css              # Tailwind CSS (purged)
├── content/
│   ├── content.js             # Content script (IIFE, minified)
│   └── content.css            # Overlay/highlighter styles
├── background/
│   └── background.js          # Service worker (IIFE, minified)
└── icons/
    ├── icon16.svg
    ├── icon32.svg
    ├── icon48.svg
    └── icon128.svg
```

---

## Project Structure

```
ttags/
├── public/
│   ├── manifest.json                 # Chrome extension manifest (MV3)
│   ├── content/
│   │   └── content.css               # Content script styles (overlays, highlights)
│   └── icons/
│       ├── icon16.svg                # Toolbar icon
│       ├── icon32.svg                # Menu icon
│       ├── icon48.svg                # Extensions page icon
│       └── icon128.svg               # Chrome Web Store icon
│
├── scripts/
│   └── build-content.cjs            # esbuild script for content + background bundles
│
├── src/
│   ├── background/                   # Background Service Worker
│   │   └── index.ts                  # Chrome lifecycle, privileged script injection,
│   │                                 # page script injection (MAIN world), message relay
│   │
│   ├── content/                      # Content Scripts (ISOLATED world)
│   │   ├── index.ts                  # Central message router (35+ message types)
│   │   ├── scanner/
│   │   │   └── PageScanner.ts        # DOM traversal, element categorization, metadata extraction
│   │   ├── picker/
│   │   │   └── ElementPicker.ts      # Interactive click-to-select element tool
│   │   ├── overlay/
│   │   │   └── ElementHighlighter.ts # Visual overlay rendering for selected elements
│   │   └── tealium/
│   │       ├── TealiumService.ts     # utag.js injection, tag firing, monitoring, data layer
│   │       ├── AutoEnrichService.ts  # SDR-based auto-tagging with reporting
│   │       └── pageScript.js         # Inline page script for MAIN world utag access
│   │
│   ├── core/                         # Business Logic (framework-agnostic)
│   │   ├── extractors/
│   │   │   └── DataExtractor.ts      # Multi-source variable extraction engine
│   │   ├── generators/
│   │   │   ├── DataLayerGenerator.ts       # utag_data JavaScript code generation
│   │   │   ├── EventTrackingGenerator.ts   # Event tracking code generation
│   │   │   ├── VariableGenerator.ts        # Variable definition code generation
│   │   │   ├── LoadRuleGenerator.ts        # Load rule configuration generation
│   │   │   └── index.ts                    # Barrel exports
│   │   ├── matching/
│   │   │   ├── SDRMatcherService.ts  # Pattern-based SDR matching engine (~940 lines)
│   │   │   └── index.ts              # Barrel export
│   │   └── parsers/
│   │       ├── SolutionDesignParser.ts     # CSV/Excel SDR import with auto-detection
│   │       └── SDRMatrixParser.ts          # Matrix-style SDR spreadsheet parser
│   │
│   ├── popup/                        # React UI Layer
│   │   ├── App.tsx                   # Root component with tab navigation + settings
│   │   ├── main.tsx                  # React DOM entry point
│   │   ├── index.html                # Popup HTML template
│   │   ├── components/
│   │   │   ├── common/               # Reusable UI components
│   │   │   │   ├── Badge/            # Status indicators and labels
│   │   │   │   ├── Button/           # Styled button with variants
│   │   │   │   ├── Checkbox/         # Toggle and multi-select controls
│   │   │   │   ├── CodeBlock/        # Syntax-highlighted code display
│   │   │   │   ├── Input/            # Text input with validation
│   │   │   │   ├── Select/           # Dropdown selector
│   │   │   │   ├── Tabs/             # Tab navigation (underline + pills variants)
│   │   │   │   └── Toast/            # Toast notification system
│   │   │   ├── layout/
│   │   │   │   ├── Header/           # App header with connection status + theme toggle
│   │   │   │   └── ConfigPanel/      # Tealium account/profile/environment configuration
│   │   │   ├── scanner/
│   │   │   │   └── ScannerPanel/     # Page element scanning interface
│   │   │   ├── tagging/
│   │   │   │   ├── TaggingPanel/     # SDR import, auto-enrich controls, tag history
│   │   │   │   └── ReportPanel/      # Live coverage report with analytics
│   │   │   └── export/
│   │   │       └── ExportPanel/      # Code generation and file export
│   │   └── stores/                   # Zustand State Management
│   │       ├── configStore.ts        # Tealium config + app settings (persisted)
│   │       ├── scannerStore.ts       # Scan state + results (session-only)
│   │       ├── taggingStore.ts       # SDR, mappings, tag history (partially persisted)
│   │       └── uiStore.ts            # Tab, modal, notification state (session-only)
│   │
│   ├── shared/                       # Cross-Layer Shared Modules
│   │   ├── types/
│   │   │   └── index.ts              # 60+ TypeScript interfaces and types
│   │   ├── messaging/
│   │   │   └── index.ts              # Typed message factory, senders, listeners, storage helpers
│   │   ├── constants/
│   │   │   └── index.ts              # Configuration defaults, selectors, templates, validation
│   │   └── utils/
│   │       └── index.ts              # String, DOM, validation, async, export utilities
│   │
│   └── assets/
│       └── styles/
│           └── index.css             # Tailwind directives + global styles
│
├── vite.config.ts                    # Vite build configuration with path aliases
├── tailwind.config.js                # Tailwind CSS with custom design system
├── tsconfig.json                     # TypeScript strict configuration
├── postcss.config.js                 # PostCSS + Tailwind + Autoprefixer
├── package.json                      # Dependencies and scripts
└── .eslintrc.cjs                     # ESLint configuration
```

---

## Core Systems

### 1. SDR Matching Engine

**File:** `src/core/matching/SDRMatcherService.ts` (~940 lines)

The heart of TTags. The SDR Matching Engine dynamically generates pattern-based rules from your Solution Design Reference and evaluates DOM elements against them in real-time.

#### How It Works

```
SDR Excel/CSV
     |
     v
[SolutionDesignParser]  --->  SolutionDesign { variables[], events[] }
     |
     v
[SDRMatcherService.initialize()]
     |
     v
Auto-generates SDRMatchRule[] from event names
     |
     v
User clicks an element
     |
     v
[SDRMatcherService.matchElement(element)]
     |
     +--> Build ClickContext (tagName, text, href, classes, region, etc.)
     +--> Evaluate all enabled rules against context
     +--> Score each rule based on matched conditions
     +--> Select highest-scoring rule above threshold
     +--> Extract variables per SDR definitions
     |
     v
SDRMatchResult { matched, event, rule, score, variables, adobeEvents }
```

#### Rule Generation

Rules are auto-generated from SDR event names using pattern recognition:

```typescript
// SDR event: "pdf_download"
// Generated rule:
{
  id: 'rule_abc123',
  eventId: 'evt_001',
  eventName: 'pdf_download',
  priority: 100,
  conditions: [
    { type: 'fileExtension', value: 'pdf|doc|docx|xlsx|xls|ppt|pptx|zip|csv', operator: 'regex' }
  ],
  isEnabled: true
}

// SDR event: "exit_link"
// Generated rule:
{
  eventName: 'exit_link',
  priority: 90,
  conditions: [
    { type: 'href', value: '<current-hostname>', operator: 'notContains' },
    { type: 'href', value: '^https?://', operator: 'regex' }
  ]
}
```

#### Match Priority Table

| Priority | Event Pattern | Detection Logic |
|:--------:|:--------------|:----------------|
| 100 | `pdf`, `download`, `document` | File extension regex against `href` |
| 95 | `video`, `media`, `play` | `<video>` tag, YouTube/Vimeo/Wistia iframe `src` |
| 90 | `exit`, `external`, `outbound` | Hostname mismatch + `http(s)://` prefix |
| 85 | `social`, `share`, `facebook` | Social media URL patterns + class detection |
| 80 | `form`, `submit`, `signup` | `<form>` tag + `<input>` elements |
| 75 | `accordion`, `expand`, `faq` | Accordion/collapse/toggle class patterns |
| 70 | `search`, `query`, `find` | Search-related classes + input types |
| 65 | `cta`, `hero`, `primary` | CTA class patterns + `[data-cta]` attributes |
| 60 | `nav`, `menu`, `header` | Navigation region detection via parent traversal |
| 10 | `generic`, `click`, `link` | Fallback &mdash; matches any interactive element |

#### Condition Types

| Type | Evaluates Against | Weight |
|:-----|:------------------|:------:|
| `fileExtension` | File extension extracted from `href` | 10 |
| `urlPattern` | Full URL regex match | 9 |
| `dataAttribute` | `data-*` attribute values | 8 |
| `id` | Element `id` attribute | 8 |
| `ariaLabel` | `aria-label` attribute | 7 |
| `class` | CSS class list | 6 |
| `href` | Link URL | 6 |
| `attribute` | Any HTML attribute | 5 |
| `tagName` | HTML tag name | 5 |
| `text` | Visible text content | 4 |
| `parentClass` | Parent element CSS classes | 3 |
| `region` | Page region (header, footer, nav, sidebar) | 3 |
| `elementType` | TTags element type (link, button, form) | 2 |

#### Match Operators

| Operator | Description |
|:---------|:------------|
| `equals` | Exact string match |
| `contains` | Substring match |
| `startsWith` | Prefix match |
| `endsWith` | Suffix match |
| `regex` | Regular expression match |
| `exists` | Attribute/value is present |
| `notExists` | Attribute/value is absent |

#### Scoring Algorithm

```
For each rule:
  conditionScore = sum of (matched conditions * condition weight)
  maxPossibleScore = sum of (all conditions * condition weight)
  normalizedScore = (conditionScore / maxPossibleScore) * 100
  finalScore = normalizedScore * (rule.priority / 100)

Best match = rule with highest finalScore >= minMatchScore (default: 30)
If no match >= threshold -> fallback to generic_link_click
```

---

### 2. Auto-Enrich Service

**File:** `src/content/tealium/AutoEnrichService.ts`

Orchestrates automatic tag firing by connecting SDR matching, variable extraction, and Tealium communication.

#### Lifecycle

```
start(solutionDesign, options?)
  |
  +--> Initialize SDRMatcherService with SDR
  +--> Attach click listener to document
  +--> Attach submit listener for forms
  |
  v
[User interacts with page]
  |
  +--> handleClick(event) / handleSubmit(event)
  +--> SDRMatcherService.matchElement(clickedElement)
  +--> If matched: extract variables, fire utag.link()
  +--> If unmatched: track as untagged, optionally fire fallback
  +--> Update internal metrics
  |
  v
stop()
  +--> Remove listeners
  +--> Return final report
```

#### Configuration Options

```typescript
interface AutoEnrichConfig {
  enableFallback: boolean;       // Fire generic_click for unmatched elements (default: true)
  fallbackEventName: string;     // Event name for fallback (default: 'generic_link_click')
  minMatchScore: number;         // Minimum score to accept match (default: 30)
  trackUntagged: boolean;        // Track unmatched elements for review (default: true)
  debugMode: boolean;            // Verbose console logging (default: false)
}
```

---

### 3. DOM Scanner

**File:** `src/content/scanner/PageScanner.ts`

Traverses the DOM tree to discover and categorize all interactive elements on a page.

#### Element Categories

| Category | Selectors |
|:---------|:----------|
| **Buttons** | `button`, `input[type="button"]`, `input[type="submit"]`, `input[type="reset"]`, `[role="button"]`, `.btn`, `.button`, `[data-track]`, `[data-analytics]` |
| **Links** | `a[href]`, `[role="link"]` |
| **Forms** | `form` |
| **Images** | `img[src]`, `picture source`, `[role="img"]` |
| **Videos** | `video`, `iframe[src*="youtube"]`, `iframe[src*="vimeo"]`, `iframe[src*="wistia"]` |
| **CTAs** | `.cta`, `.call-to-action`, `[data-cta]`, `.hero-button`, `.primary-action` |

#### Ignored Elements

Elements matching these selectors are automatically excluded:

```
[data-ttags-ignore]    .ttags-overlay     .ttags-highlight
script                 style              noscript
template               [hidden]           [aria-hidden="true"]
```

#### Extraction Per Element

For each discovered element, the scanner extracts:

- **Identity:** Generated CSS selector, XPath, element ID
- **Content:** Visible text (truncated), inner HTML snippet
- **Attributes:** All HTML attributes as key-value pairs
- **Position:** Bounding rect (top, left, width, height)
- **Visibility:** Whether the element is in viewport
- **Form Data:** For `<form>` elements: fields, action, method, file upload capability

---

### 4. Tealium Service

**File:** `src/content/tealium/TealiumService.ts`

Manages the full Tealium lifecycle: injection, tag firing, monitoring, and data layer management.

#### Capabilities

| Feature | Method | Description |
|:--------|:-------|:------------|
| **Inject** | `injectTealium(config)` | Loads `utag.js` from Tealium CDN via page script bridge |
| **Fire Link** | `fireTag('link', data)` | Calls `utag.link(data)` for interaction events |
| **Fire View** | `fireTag('view', data)` | Calls `utag.view(data)` for virtual page views |
| **Monitor** | `startMonitoring()` | Intercepts all `utag.link`/`utag.view` calls |
| **Data Layer** | `setUtagData(data)` | Merges variables into `window.utag_data` |
| **Listeners** | `attachListener(selector)` | Attaches click tracking to specific elements |
| **Status** | `getStatus()` | Returns Tealium load state, account, profile, environment |

#### Tealium CDN URL Format

```
https://tags.tiqcdn.com/utag/{account}/{profile}/{environment}/utag.js
```

Example: `https://tags.tiqcdn.com/utag/my-company/main/dev/utag.js`

---

### 5. Code Generators

**Directory:** `src/core/generators/`

Generate production-ready JavaScript code from scan results and SDR definitions.

| Generator | Output | Use Case |
|:----------|:-------|:---------|
| `DataLayerGenerator` | `utag_data` initialization script | Generate the data layer code to add to your site |
| `EventTrackingGenerator` | `utag.link()` / `utag.view()` call code | Generate event tracking snippets |
| `VariableGenerator` | Variable definition code | Document and scaffold variable declarations |
| `LoadRuleGenerator` | Load rule configuration | Generate Tealium load rule logic |

Each generator respects the user's **naming convention** preference (snake_case, camelCase, or kebab-case) and optionally includes timestamps.

---

### 6. SDR Parser

**Files:** `src/core/parsers/SolutionDesignParser.ts`, `SDRMatrixParser.ts`

#### Supported Formats

| Format | Extension | Parser |
|:-------|:----------|:-------|
| Excel Workbook | `.xlsx`, `.xls` | SolutionDesignParser (via XLSX library) |
| Comma-Separated Values | `.csv` | SolutionDesignParser |
| Matrix-Style SDR | `.xlsx` | SDRMatrixParser (events as columns, variables as rows) |

#### Auto-Detection Logic

The parser automatically maps columns by scanning header names:

| Expected Column | Matches (case-insensitive) |
|:----------------|:---------------------------|
| Variable Name | `name`, `variable`, `data element` |
| Description | `description`, `desc`, `definition` |
| Data Type | `type`, `data type`, `format` |
| Sample Value | `sample`, `example`, `value` |
| Adobe eVar | `evar`, `evar mapping` |
| Adobe Prop | `prop`, `sprop`, `traffic variable` |
| Adobe Event | `event`, `success event` |
| Source | `source`, `origin`, `extraction` |

#### Output Structure

```typescript
interface SolutionDesign {
  id: string;
  name: string;
  version: string;
  variables: SolutionVariable[];   // Parsed variable definitions
  events: SolutionEvent[];         // Generated event definitions
  importedAt: number;              // Timestamp
  source: {
    fileName: string;
    format: 'csv' | 'excel';
    rowCount: number;
  };
}
```

---

### 7. Real-Time Reporting

**File:** `src/popup/components/tagging/ReportPanel/ReportPanel.tsx`

The Tagging Report provides live analytics when Auto-Enrich is active, polling every 5 seconds.

#### Report Metrics

| Metric | Description |
|:-------|:------------|
| **Total Tagged** | Elements successfully matched and fired |
| **Total Fallback** | Elements fired with generic_link_click fallback |
| **Total Untagged** | Elements that didn't match any SDR rule |
| **Match Rate** | Percentage of interactions with SDR matches |
| **Event Coverage** | SDR events used / total SDR events |
| **Variable Coverage** | SDR variables used / total SDR variables |
| **Tags by Event** | Breakdown of tag fires per event type |
| **Adobe Events** | Distribution of Adobe Analytics events fired |
| **Untagged Elements** | List with reason, selector, and suggested event |
| **Errors** | Any tag firing or extraction failures |

---

## State Management

TTags uses **Zustand** for state management with selective persistence.

### Stores

| Store | File | Persisted | Purpose |
|:------|:-----|:---------:|:--------|
| **configStore** | `stores/configStore.ts` | Yes | Tealium config (account, profile, env), app settings (theme, naming, timestamps), recent profiles |
| **taggingStore** | `stores/taggingStore.ts` | Partial | SDR data, element-to-event mappings, auto-enrich enabled state (persisted). Tag history, intercepted calls, Tealium status (session-only) |
| **scannerStore** | `stores/scannerStore.ts` | No | Scan state, progress, results, element selections |
| **uiStore** | `stores/uiStore.ts` | No | Active tab, loading state, modals, notifications, expanded sections |

### Persistence

Persisted stores use Zustand's `persist` middleware writing to `localStorage` in the popup context. Data survives popup close/reopen but not extension reinstall.

| Persisted Data | Storage Key |
|:---------------|:------------|
| Tealium Account Config | `ttags_config` |
| App Settings | `ttags_settings` |
| Solution Design (SDR) | via tagging store |
| Element Mappings | via tagging store |
| Auto-Enrich Enabled | via tagging store |
| Theme Preference | `ttags_theme` |

---

## Messaging Protocol

All inter-component communication uses typed messages with the following pattern:

```typescript
// Message structure
interface Message<T> {
  type: MessageType;
  payload: T;
  timestamp: number;
  source: 'popup' | 'content' | 'background';
  id: string;
}
```

### Message Reference

#### Tealium Operations

| Message | Direction | Payload | Response |
|:--------|:----------|:--------|:---------|
| `INJECT_TEALIUM` | Popup -> Content | `{ account, profile, environment }` | `{ success, status }` |
| `GET_TEALIUM_STATUS` | Popup -> Content | `{}` | `{ isLoaded, account, profile, environment }` |
| `FIRE_TAG` | Popup -> Content | `{ method: 'link'\|'view', data, eventName }` | `{ success, tag }` |
| `SET_UTAG_DATA` | Popup -> Content | `{ data }` | `{ success }` |
| `GET_UTAG_DATA` | Popup -> Content | `{}` | `{ data }` |
| `START_MONITORING` | Popup -> Content | `{}` | `{ success }` |
| `STOP_MONITORING` | Popup -> Content | `{}` | `{ success }` |
| `GET_FIRED_TAGS` | Popup -> Content | `{}` | `{ tags[] }` |

#### Auto-Enrich Operations

| Message | Direction | Payload | Response |
|:--------|:----------|:--------|:---------|
| `START_AUTO_ENRICH` | Popup -> Content | `{ solutionDesign, options? }` | `{ success }` |
| `STOP_AUTO_ENRICH` | Popup -> Content | `{}` | `{ success }` |
| `GET_TAGGING_REPORT` | Popup -> Content | `{}` | `{ success, report: TaggingReport }` |
| `GET_UNTAGGED_ELEMENTS` | Popup -> Content | `{}` | `{ success, untagged[] }` |
| `GET_MATCH_RULES` | Popup -> Content | `{}` | `{ success, rules[] }` |
| `CLEAR_TRACKING` | Popup -> Content | `{}` | `{ success }` |

#### Scanner Operations

| Message | Direction | Payload | Response |
|:--------|:----------|:--------|:---------|
| `SCAN_PAGE` | Popup -> Content | `{ options: ScanOptions }` | `{ results: ScanResults }` |
| `START_PICKER` | Popup -> Content | `{}` | `{ success }` |
| `STOP_PICKER` | Popup -> Content | `{}` | `{ success }` |
| `HIGHLIGHT_ELEMENT` | Popup -> Content | `{ selector, color? }` | `{ success }` |
| `CLEAR_HIGHLIGHTS` | Popup -> Content | `{}` | `{ success }` |

#### Data Extraction

| Message | Direction | Payload | Response |
|:--------|:----------|:--------|:---------|
| `EXTRACT_DATA` | Popup -> Content | `{ selector, variables[] }` | `{ data }` |
| `GET_PAGE_DATA` | Popup -> Content | `{}` | `{ metadata: PageMetadata }` |

---

## Build System

### Available Commands

| Command | Description |
|:--------|:------------|
| `npm install` | Install all dependencies |
| `npm run dev` | Start Vite dev server (popup hot reload) |
| `npm run build` | Full production build (TypeScript + Vite + esbuild) |
| `npm run lint` | Run ESLint with zero-warning policy |
| `npm run format` | Format all source files with Prettier |
| `npm run test` | Run test suite with Vitest |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run package` | Build + package for distribution |

### Path Aliases

All imports use path aliases for clean, refactorable imports:

| Alias | Maps To | Usage |
|:------|:--------|:------|
| `@/*` | `src/*` | General imports |
| `@popup/*` | `src/popup/*` | Popup components and stores |
| `@content/*` | `src/content/*` | Content script services |
| `@background/*` | `src/background/*` | Background worker |
| `@core/*` | `src/core/*` | Business logic |
| `@shared/*` | `src/shared/*` | Types, messaging, utils, constants |

Aliases are configured in both `vite.config.ts` (popup) and `scripts/build-content.cjs` (content/background) to ensure consistent resolution across all build targets.

---

## Usage Guide

### Step 1: Configure Tealium

1. Click the TTags icon in the Chrome toolbar
2. Enter your Tealium credentials in the Config panel:
   - **Account Name** &mdash; e.g., `my-company`
   - **Profile Name** &mdash; e.g., `main`
   - **Environment** &mdash; `dev`, `qa`, or `prod`
3. Click **Inject Tealium**
4. The header status indicator will turn green showing **Connected**

### Step 2: Import Your SDR

1. Navigate to the **Tagging** tab
2. Click **Import CSV/Excel**
3. Select your SDR file (`.xlsx`, `.xls`, or `.csv`)
4. The parser will auto-detect columns and generate variable + event definitions
5. Verify the imported count matches your SDR (e.g., "24 variables, 8 events loaded")

### Step 3: Enable Auto-Enrich

1. Ensure both conditions are met: Tealium is connected + SDR is loaded
2. Toggle **Auto-Enrich** to ON
3. The system will:
   - Initialize the SDR Matching Engine
   - Generate match rules from your SDR events
   - Attach click/submit listeners to the page
   - Log: `TTags: Auto-enrich started with SDR matching`

### Step 4: Interact with the Page

Simply browse the page normally. Every click on an interactive element will:
- Be matched against your SDR rules
- Have variables extracted per SDR definitions
- Fire `utag.link()` with the correct data layer

### Step 5: Monitor Coverage

1. Expand the **Tagging Report** section in the Tagging tab
2. View real-time metrics:
   - **Quick Stats** &mdash; Tagged / Fallback / Untagged / Match Rate
   - **SDR Coverage** &mdash; Event and variable utilization percentages
   - **Tags by Event** &mdash; Breakdown per event type
   - **Untagged Elements** &mdash; Elements needing SDR review with suggested events

### Step 6: Export Code

1. Navigate to the **Export** tab
2. Select export format (JavaScript, JSON, or Markdown)
3. Generate and download:
   - Data layer initialization code
   - Event tracking snippets
   - Variable definitions
   - Load rule configurations

---

## Testing

### Build Verification

```bash
# Full build with type checking
npm run build

# Lint check (zero-warning policy)
npm run lint
```

### Manual Testing Checklist

#### 1. Extension Loading
- [ ] Build succeeds without errors
- [ ] Extension loads in `chrome://extensions` without errors
- [ ] Popup opens on toolbar icon click
- [ ] All four tabs are accessible (Tagging, Scan, Export, Settings)
- [ ] Theme toggle cycles through Light/Dark/System

#### 2. Tealium Injection
- [ ] Enter valid Tealium config and click Inject
- [ ] Header status changes from "Offline" (gray) to "Connected" (green)
- [ ] Open browser console, type `utag` &mdash; should be defined
- [ ] Type `utag_data` &mdash; should contain page-level variables

#### 3. SDR Import
- [ ] Import a `.xlsx` SDR file with variable and event columns
- [ ] Verify variable count matches SDR
- [ ] Verify event count matches SDR
- [ ] Import a `.csv` file &mdash; should work identically

#### 4. Auto-Enrich Matching
- [ ] Enable Auto-Enrich toggle
- [ ] Click a PDF link &mdash; should match `pdf_download` event
- [ ] Click an external link &mdash; should match `exit_link` event
- [ ] Click a navigation link &mdash; should match `navigation` event
- [ ] Click a CTA button &mdash; should match `cta_click` event
- [ ] Submit a form &mdash; should match `form_submit` event
- [ ] Check console for: `TTags: Matched and fired: <event_name> Score: <score>`

#### 5. Tagging Report
- [ ] Expand Tagging Report section
- [ ] Verify Quick Stats update after each interaction
- [ ] Verify SDR Coverage percentages are accurate
- [ ] Check Untagged Elements list shows elements without SDR matches
- [ ] Verify Tags by Event breakdown matches actual clicks

#### 6. Network Verification
- [ ] Open Chrome DevTools Network tab
- [ ] Filter by `b/ss` (Adobe Analytics) or your beacon URL
- [ ] Click elements and verify correct eVars/props/events in requests
- [ ] Verify `utag.link()` calls appear in console

### Expected Console Output

```
TTags: Content script loaded
TTags: Page script injected
TTags: Tealium injected successfully: my-company/main/dev
TTags: Auto-enrich started with SDR matching
TTags: SDR has 24 variables and 8 events
TTags: Generated 12 match rules
TTags: Matched and fired: pdf_download Score: 95
TTags: Variables: {event_name: "pdf_download", link_url: "...", link_text: "..."}
TTags: Matched and fired: exit_link Score: 88
TTags: Variables: {event_name: "exit_link", link_url: "...", exit_domain: "..."}
TTags: No SDR match for element, using fallback: generic_link_click
```

---

## Extending TTags

### Adding a New Event Type

1. Open `src/core/matching/SDRMatcherService.ts`
2. Add a new pattern in the `generateMatchRulesFromSDR` method:

```typescript
// Add new event type recognition
if (eventName.includes('tab_click') || eventName.includes('tab_switch')) {
  rules.push({
    id: generateId('rule'),
    eventId: event.id,
    eventName: event.name,
    priority: 72,  // Between search (70) and accordion (75)
    conditions: [
      { type: 'class', value: 'tab|tab-panel|tab-button', operator: 'regex' },
      { type: 'attribute', value: 'role=tab', operator: 'contains' }
    ],
    isEnabled: true,
  });
}
```

### Adding a New Variable Extraction Source

1. Open `src/core/extractors/DataExtractor.ts`
2. Add a new case in `extractVariableValue()`:

```typescript
case 'graphql':
  return extractFromGraphQLCache(sourceConfig);
```

### Adding a New UI Component

1. Create component directory under `src/popup/components/`
2. Follow existing patterns: named export + barrel `index.ts`
3. Use Tailwind utilities with the custom design tokens
4. Import from stores using hooks: `useConfigStore()`, `useTaggingStore()`, etc.

---

## Security Model

### Chrome Permissions

| Permission | Scope | Justification |
|:-----------|:------|:--------------|
| `activeTab` | Current tab only | Required to inject content scripts and read DOM |
| `storage` | Extension storage | Persist user config, SDR data, and settings |
| `scripting` | Execute in MAIN world | Required for Tealium injection (CSP bypass) |
| `clipboardWrite` | Write to clipboard | Copy generated code to clipboard |
| `<all_urls>` | All websites | Content script must run on any site the user wants to tag |

### Content Security Policy

```json
"content_security_policy": {
  "extension_pages": "script-src 'self'; object-src 'self'"
}
```

### Data Isolation

- Content scripts execute in the **ISOLATED** world &mdash; cannot access or be accessed by page JavaScript
- Page script bridge uses **CustomEvents** which are synchronous and cannot be intercepted by page scripts
- No user credentials are transmitted externally &mdash; all Tealium config is used only for CDN URL construction
- SDR data remains in browser localStorage &mdash; never sent to external servers
- No `eval()` usage &mdash; page script injection uses `chrome.scripting.executeScript` for safe execution

---

## Troubleshooting

### Extension Not Loading

| Symptom | Cause | Fix |
|:--------|:------|:----|
| "Error loading extension" | Build artifacts missing | Run `npm run build` and reload |
| "Manifest parse error" | Invalid manifest.json | Check `public/manifest.json` syntax |
| No popup on icon click | Popup path mismatch | Verify `dist/popup/index.html` exists |

### Tealium Not Injecting

| Symptom | Cause | Fix |
|:--------|:------|:----|
| Status stays "Offline" | Wrong credentials | Verify account/profile/environment |
| CSP error in console | Strict site CSP | Extension uses `scripting` API to bypass &mdash; check Chrome version >= 88 |
| "utag is not defined" | Script not loaded | Check Network tab for failed utag.js request |

### Auto-Enrich Not Firing

| Symptom | Cause | Fix |
|:--------|:------|:----|
| Toggle won't enable | Prerequisites not met | Both Tealium must be connected AND SDR must be imported |
| No console logs on click | Listener not attached | Check for "Auto-enrich started" in console |
| Wrong event matched | Rule priority issue | Check match scores in Tagging Report |
| All clicks are "generic" | SDR events missing | Verify SDR has event definitions (not just variables) |

### SDR Import Issues

| Symptom | Cause | Fix |
|:--------|:------|:----|
| "No variables found" | Column mapping failed | Ensure headers contain: Name, Description, Type, eVar, Prop |
| "0 events loaded" | No event columns | Add Event Type / Event Name columns to SDR |
| Parse error | Corrupted file | Re-export SDR as `.xlsx` or `.csv` from Excel/Sheets |

### Tags Not in Analytics

| Symptom | Cause | Fix |
|:--------|:------|:----|
| No `b/ss` requests | Adobe tag not configured | Configure Adobe Analytics tag in Tealium iQ |
| Wrong eVars/props | Variable mapping mismatch | Verify SDR Adobe mappings match Tealium mappings |
| Missing events | Event not set | Check SDR has `s.events` mapping for the event |

---

## Version History

### v1.0.0 &mdash; Initial Release

- Chrome Manifest V3 extension with dual-world architecture
- Tealium `utag.js` injection with CSP bypass via `chrome.scripting` API
- SDR Excel/CSV parsing with auto-column detection
- Pattern-based SDR Matching Engine with 13 condition types and weighted scoring
- Auto-Enrich service for real-time automatic tagging
- Fallback governance with `generic_link_click` for unmatched elements
- Untagged element tracking with suggested event assignments
- Real-time Tagging Report with coverage analytics
- Adobe Analytics variable mapping (eVars, props, events)
- Code generation for data layers, event tracking, variables, and load rules
- Interactive element picker and visual highlighter
- Dark mode support with system preference detection
- Zustand state management with selective persistence

---

## License

MIT License &mdash; See [LICENSE](LICENSE) file for details.

---

<p align="center">
  <strong>Built for analytics teams who ship fast.</strong>
</p>
