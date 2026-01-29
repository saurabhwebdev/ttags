# TTags - Tealium iQ Automation Chrome Extension

## Feature Specification Document

**Version:** 1.0.0
**Last Updated:** January 2026
**Status:** Phase 1 Complete - MVP Implementation

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Product Vision](#product-vision)
3. [User Personas](#user-personas)
4. [Feature Specifications](#feature-specifications)
5. [Technical Architecture](#technical-architecture)
6. [UI/UX Specifications](#uiux-specifications)
7. [Data Models](#data-models)
8. [API Specifications](#api-specifications)
9. [Security Considerations](#security-considerations)
10. [Testing Strategy](#testing-strategy)
11. [Deployment Guide](#deployment-guide)
12. [Roadmap](#roadmap)

---

## Executive Summary

**TTags** is an enterprise-grade Chrome extension that automates Tealium iQ setup and configuration. It eliminates manual data layer creation, event tracking setup, and load rule configuration by providing an intelligent, visual interface that scans websites and generates production-ready Tealium configurations.

### Key Value Propositions

| Benefit | Description |
|---------|-------------|
| **Time Savings** | Reduce Tealium setup time from hours to minutes |
| **Consistency** | Enforce naming conventions and best practices |
| **Accuracy** | Eliminate human error in configuration |
| **Scalability** | Easily replicate setups across multiple sites |

---

## Product Vision

### Mission Statement

> Empower digital analytics teams to deploy Tealium iQ configurations with zero manual coding, ensuring consistency, accuracy, and adherence to enterprise standards.

### Goals

1. **Automate** - Eliminate repetitive manual configuration tasks
2. **Standardize** - Enforce consistent naming and structure conventions
3. **Accelerate** - Reduce implementation time by 80%
4. **Validate** - Catch configuration errors before deployment

---

## User Personas

### Persona 1: Digital Analytics Manager

| Attribute | Details |
|-----------|---------|
| **Name** | Sarah Chen |
| **Role** | Digital Analytics Manager |
| **Experience** | 5+ years in analytics |
| **Pain Points** | Inconsistent implementations across teams, slow deployment cycles |
| **Goals** | Standardize Tealium setups, reduce QA time |

### Persona 2: Tag Implementation Specialist

| Attribute | Details |
|-----------|---------|
| **Name** | Marcus Johnson |
| **Role** | Tag Management Specialist |
| **Experience** | 2 years with Tealium |
| **Pain Points** | Repetitive setup tasks, keeping track of data layer variables |
| **Goals** | Faster implementations, reduce errors |

### Persona 3: Marketing Technologist

| Attribute | Details |
|-----------|---------|
| **Name** | Emily Rodriguez |
| **Role** | Marketing Technology Lead |
| **Experience** | Limited Tealium knowledge |
| **Pain Points** | Dependency on technical teams for tag setup |
| **Goals** | Self-service tag configuration |

---

## Feature Specifications

### F1: Extension Core

#### F1.1: Popup Interface

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F1.1.1 | Configuration Panel | P0 | Input fields for Tealium account, profile, environment |
| F1.1.2 | Tab Navigation | P0 | Tabs for Scanner, Variables, Rules, Export |
| F1.1.3 | Status Indicator | P0 | Show current scan/generation status |
| F1.1.4 | Dark/Light Mode | P1 | Theme toggle for user preference |
| F1.1.5 | Responsive Layout | P0 | Adapts to different popup sizes |

#### F1.2: Settings Management

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F1.2.1 | Persistent Settings | P0 | Save account/profile across sessions |
| F1.2.2 | Multiple Profiles | P1 | Save and switch between configurations |
| F1.2.3 | Export/Import Settings | P2 | Share settings across team members |
| F1.2.4 | Default Templates | P1 | Pre-configured templates for common setups |

---

### F2: Page Scanner

#### F2.1: Automatic Detection

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F2.1.1 | Page Metadata Scan | P0 | Extract title, URL, path, referrer, canonical |
| F2.1.2 | Button Detection | P0 | Find all buttons with text, ID, classes |
| F2.1.3 | Link Detection | P0 | Find all anchor tags with href, text |
| F2.1.4 | Form Detection | P0 | Find all forms with ID, name, fields |
| F2.1.5 | CTA Detection | P1 | Identify call-to-action elements by heuristics |
| F2.1.6 | Navigation Detection | P1 | Identify nav menus and items |
| F2.1.7 | Video Detection | P2 | Find embedded videos (YouTube, Vimeo, HTML5) |
| F2.1.8 | E-commerce Detection | P2 | Detect product, cart, checkout elements |

#### F2.2: Visual Element Picker

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F2.2.1 | Hover Highlight | P0 | Highlight elements on mouse hover |
| F2.2.2 | Click to Select | P0 | Select element by clicking |
| F2.2.3 | Element Info Panel | P0 | Show tag, ID, classes, text of selected element |
| F2.2.4 | CSS Selector Generation | P0 | Auto-generate optimal CSS selector |
| F2.2.5 | XPath Generation | P2 | Generate XPath as alternative |
| F2.2.6 | Multi-Select Mode | P1 | Select multiple similar elements |
| F2.2.7 | Parent/Child Navigation | P1 | Navigate DOM tree from selected element |

#### F2.3: Scan Results Management

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F2.3.1 | Results List View | P0 | Display all detected elements in list |
| F2.3.2 | Category Grouping | P0 | Group by type (buttons, links, forms) |
| F2.3.3 | Search/Filter | P1 | Search through detected elements |
| F2.3.4 | Bulk Select/Deselect | P0 | Select all/none in category |
| F2.3.5 | Element Preview | P1 | Highlight element on page when hovering in list |
| F2.3.6 | Custom Naming | P0 | Rename elements for tracking |

---

### F3: Data Layer Generator

#### F3.1: utag_data Generation

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F3.1.1 | Standard Variables | P0 | Generate page_name, page_url, page_path, etc. |
| F3.1.2 | Custom Variables | P0 | Add user-defined variables |
| F3.1.3 | Dynamic Value Mapping | P1 | Map variables to DOM elements |
| F3.1.4 | Conditional Logic | P2 | Add conditions for variable values |
| F3.1.5 | Data Type Validation | P1 | Ensure correct data types |
| F3.1.6 | Array Support | P1 | Support for array-type variables |

#### F3.2: Variable Naming

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F3.2.1 | Naming Convention Enforcement | P0 | snake_case, camelCase options |
| F3.2.2 | Prefix Configuration | P1 | Add custom prefixes to variable names |
| F3.2.3 | Reserved Word Prevention | P0 | Prevent use of JavaScript reserved words |
| F3.2.4 | Duplicate Detection | P0 | Warn on duplicate variable names |

---

### F4: Event Tracking Generator

#### F4.1: Click Tracking

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F4.1.1 | Click Event Listeners | P0 | Generate click tracking code |
| F4.1.2 | Event Delegation | P0 | Use efficient event delegation pattern |
| F4.1.3 | Data Attributes | P0 | Support data-track-* attributes |
| F4.1.4 | Click Data Capture | P0 | Capture element text, ID, classes, href |
| F4.1.5 | Custom Event Names | P0 | Allow custom event naming |
| F4.1.6 | Debounce Option | P2 | Prevent duplicate rapid clicks |

#### F4.2: Form Tracking

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F4.2.1 | Form Submit Listeners | P0 | Track form submissions |
| F4.2.2 | Field Inventory | P0 | List form fields (names only, no values) |
| F4.2.3 | Validation State | P1 | Track valid/invalid submission |
| F4.2.4 | Form Abandonment | P2 | Detect form abandonment |
| F4.2.5 | Field Interaction | P2 | Track field focus/blur events |

#### F4.3: Page View Tracking

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F4.3.1 | Initial Page View | P0 | Fire on DOM ready |
| F4.3.2 | SPA Support | P1 | Detect route changes in SPAs |
| F4.3.3 | Virtual Page Views | P1 | Support manual virtual page views |
| F4.3.4 | Performance Metrics | P2 | Include page load timing |

#### F4.4: Custom Events

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F4.4.1 | Event Builder | P1 | Visual interface to create custom events |
| F4.4.2 | Trigger Configuration | P1 | Define when event should fire |
| F4.4.3 | Payload Builder | P1 | Define data to send with event |
| F4.4.4 | Event Templates | P2 | Pre-built templates for common events |

---

### F5: Tealium Configuration Generator

#### F5.1: Variable Definitions

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F5.1.1 | UDO Variable Generation | P0 | Create UDO-type variable definitions |
| F5.1.2 | Data Layer Variable Types | P0 | Support all Tealium variable types |
| F5.1.3 | Variable Descriptions | P1 | Auto-generate descriptions |
| F5.1.4 | Variable Export Format | P0 | Export as JSON for Tealium import |

#### F5.2: Load Rules

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F5.2.1 | All Pages Rule | P0 | Generate rule for all pages |
| F5.2.2 | Event-Based Rules | P0 | Rules based on event_name |
| F5.2.3 | URL-Based Rules | P1 | Rules based on page URL patterns |
| F5.2.4 | Custom Conditions | P1 | Build custom rule conditions |
| F5.2.5 | Rule Logic Builder | P1 | AND/OR condition builder |

#### F5.3: Tag Templates

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F5.3.1 | Base Tag Template | P0 | Universal tag firing on all pages |
| F5.3.2 | GA4 Template | P2 | Pre-configured GA4 tag |
| F5.3.3 | Meta Pixel Template | P2 | Pre-configured Meta Pixel tag |
| F5.3.4 | Custom Tag Builder | P2 | Build custom tag configurations |

---

### F6: Export & Output

#### F6.1: Code Export

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F6.1.1 | Copy to Clipboard | P0 | One-click copy for each output |
| F6.1.2 | Download Individual Files | P0 | Download each file separately |
| F6.1.3 | Download as ZIP | P1 | Download all files as ZIP archive |
| F6.1.4 | Syntax Highlighting | P0 | Display code with syntax highlighting |
| F6.1.5 | Minified Option | P2 | Option to minify output code |

#### F6.2: Documentation Export

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F6.2.1 | Implementation Guide | P0 | Generate setup instructions |
| F6.2.2 | Variable Dictionary | P1 | Export variable documentation |
| F6.2.3 | Event Catalog | P1 | Export event documentation |
| F6.2.4 | PDF Export | P2 | Export documentation as PDF |

#### F6.3: Tealium Integration

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F6.3.1 | JSON Import Format | P0 | Export in Tealium import format |
| F6.3.2 | API Integration | P3 | Direct push to Tealium via API |
| F6.3.3 | Profile Backup | P3 | Export/import full profile configs |

---

### F7: Validation & Testing

#### F7.1: Configuration Validation

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F7.1.1 | Syntax Validation | P0 | Validate generated JavaScript syntax |
| F7.1.2 | Variable Validation | P0 | Check for naming conflicts |
| F7.1.3 | Rule Validation | P1 | Validate load rule logic |
| F7.1.4 | Best Practice Check | P1 | Flag deviations from best practices |

#### F7.2: Live Testing

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F7.2.1 | Console Preview | P1 | Preview tracking in browser console |
| F7.2.2 | Event Simulator | P2 | Simulate events without real interaction |
| F7.2.3 | Data Layer Inspector | P1 | View current utag_data state |
| F7.2.4 | Network Monitor | P2 | Monitor tag network requests |

---

### F8: Project Management

#### F8.1: Project Storage

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F8.1.1 | Save Project | P1 | Save current configuration as project |
| F8.1.2 | Load Project | P1 | Load saved project |
| F8.1.3 | Project History | P2 | Version history for projects |
| F8.1.4 | Cloud Sync | P3 | Sync projects across devices |

#### F8.2: Team Collaboration

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F8.2.1 | Export Project File | P1 | Export project as shareable file |
| F8.2.2 | Import Project File | P1 | Import shared project file |
| F8.2.3 | Team Templates | P3 | Shared templates for team use |

---

## Technical Architecture

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        TTags Chrome Extension                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────────────┐  │
│  │   Popup UI   │◄──►│  Background  │◄──►│   Content Scripts    │  │
│  │   (React)    │    │   Service    │    │   (Page Scanner)     │  │
│  └──────────────┘    └──────────────┘    └──────────────────────┘  │
│         │                   │                       │               │
│         ▼                   ▼                       ▼               │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────────────┐  │
│  │    State     │    │   Storage    │    │    DOM Analysis      │  │
│  │  Management  │    │   Service    │    │      Engine          │  │
│  └──────────────┘    └──────────────┘    └──────────────────────┘  │
│         │                   │                       │               │
│         ▼                   ▼                       ▼               │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    Core Services Layer                       │   │
│  ├──────────────┬──────────────┬──────────────┬────────────────┤   │
│  │   Scanner    │  Generator   │  Validator   │    Exporter    │   │
│  │   Service    │   Service    │   Service    │    Service     │   │
│  └──────────────┴──────────────┴──────────────┴────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **UI Framework** | React 18 | Component-based, large ecosystem |
| **State Management** | Zustand | Lightweight, simple API |
| **Styling** | Tailwind CSS | Utility-first, rapid development |
| **Build Tool** | Vite | Fast builds, excellent DX |
| **Language** | TypeScript | Type safety, better maintainability |
| **Testing** | Vitest + Testing Library | Fast, React-friendly |
| **Linting** | ESLint + Prettier | Code consistency |

### Directory Structure

```
ttags/
├── src/
│   ├── popup/                    # Popup UI
│   │   ├── components/           # React components
│   │   │   ├── common/           # Shared components
│   │   │   │   ├── Button/
│   │   │   │   ├── Input/
│   │   │   │   ├── Select/
│   │   │   │   ├── Tabs/
│   │   │   │   ├── Modal/
│   │   │   │   └── Toast/
│   │   │   ├── layout/           # Layout components
│   │   │   │   ├── Header/
│   │   │   │   ├── Sidebar/
│   │   │   │   └── Footer/
│   │   │   ├── scanner/          # Scanner components
│   │   │   │   ├── ScannerPanel/
│   │   │   │   ├── ElementList/
│   │   │   │   ├── ElementPicker/
│   │   │   │   └── ScanResults/
│   │   │   ├── generator/        # Generator components
│   │   │   │   ├── DataLayerBuilder/
│   │   │   │   ├── VariableEditor/
│   │   │   │   └── RuleBuilder/
│   │   │   ├── export/           # Export components
│   │   │   │   ├── CodePreview/
│   │   │   │   ├── ExportPanel/
│   │   │   │   └── DownloadButton/
│   │   │   └── settings/         # Settings components
│   │   │       ├── ConfigForm/
│   │   │       └── ProfileManager/
│   │   ├── hooks/                # Custom React hooks
│   │   │   ├── useScanner.ts
│   │   │   ├── useGenerator.ts
│   │   │   ├── useStorage.ts
│   │   │   └── useTheme.ts
│   │   ├── stores/               # Zustand stores
│   │   │   ├── scannerStore.ts
│   │   │   ├── configStore.ts
│   │   │   └── uiStore.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.html
│   │
│   ├── background/               # Background service worker
│   │   ├── index.ts
│   │   ├── messageHandler.ts
│   │   └── storageManager.ts
│   │
│   ├── content/                  # Content scripts
│   │   ├── index.ts
│   │   ├── scanner/
│   │   │   ├── pageScanner.ts
│   │   │   ├── elementDetector.ts
│   │   │   ├── buttonDetector.ts
│   │   │   ├── linkDetector.ts
│   │   │   ├── formDetector.ts
│   │   │   └── metadataExtractor.ts
│   │   ├── picker/
│   │   │   ├── elementPicker.ts
│   │   │   ├── highlighter.ts
│   │   │   └── selectorGenerator.ts
│   │   └── overlay/
│   │       ├── infoPanel.ts
│   │       └── styles.ts
│   │
│   ├── core/                     # Core business logic
│   │   ├── services/
│   │   │   ├── ScannerService.ts
│   │   │   ├── GeneratorService.ts
│   │   │   ├── ValidatorService.ts
│   │   │   └── ExporterService.ts
│   │   ├── generators/
│   │   │   ├── DataLayerGenerator.ts
│   │   │   ├── EventTrackingGenerator.ts
│   │   │   ├── VariableGenerator.ts
│   │   │   ├── LoadRuleGenerator.ts
│   │   │   └── TagTemplateGenerator.ts
│   │   ├── validators/
│   │   │   ├── SyntaxValidator.ts
│   │   │   ├── NamingValidator.ts
│   │   │   └── BestPracticeValidator.ts
│   │   └── templates/
│   │       ├── dataLayerTemplates.ts
│   │       ├── eventTemplates.ts
│   │       └── tagTemplates.ts
│   │
│   ├── shared/                   # Shared utilities
│   │   ├── types/
│   │   │   ├── scanner.types.ts
│   │   │   ├── generator.types.ts
│   │   │   ├── tealium.types.ts
│   │   │   └── config.types.ts
│   │   ├── constants/
│   │   │   ├── defaults.ts
│   │   │   ├── selectors.ts
│   │   │   └── messages.ts
│   │   ├── utils/
│   │   │   ├── dom.ts
│   │   │   ├── string.ts
│   │   │   ├── validation.ts
│   │   │   └── export.ts
│   │   └── messaging/
│   │       ├── messageTypes.ts
│   │       └── messageBus.ts
│   │
│   └── assets/                   # Static assets
│       ├── icons/
│       └── styles/
│           └── globals.css
│
├── public/
│   └── manifest.json
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docs/
│   ├── architecture.md
│   ├── development.md
│   └── api.md
│
├── scripts/
│   ├── build.ts
│   └── package.ts
│
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## UI/UX Specifications

### Design System

#### Color Palette

| Name | Light Mode | Dark Mode | Usage |
|------|------------|-----------|-------|
| Primary | `#0052CC` | `#4C9AFF` | Buttons, links, accents |
| Secondary | `#6554C0` | `#998DD9` | Secondary actions |
| Success | `#00875A` | `#57D9A3` | Success states |
| Warning | `#FF8B00` | `#FFAB00` | Warning states |
| Error | `#DE350B` | `#FF5630` | Error states |
| Neutral 100 | `#FFFFFF` | `#1D2125` | Background |
| Neutral 200 | `#F4F5F7` | `#22272B` | Card background |
| Neutral 300 | `#EBECF0` | `#2C333A` | Borders |
| Neutral 800 | `#172B4D` | `#B6C2CF` | Primary text |
| Neutral 600 | `#5E6C84` | `#8C9BAB` | Secondary text |

#### Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| H1 | Inter | 20px | 600 |
| H2 | Inter | 16px | 600 |
| H3 | Inter | 14px | 600 |
| Body | Inter | 13px | 400 |
| Small | Inter | 11px | 400 |
| Code | JetBrains Mono | 12px | 400 |

#### Spacing Scale

| Name | Value |
|------|-------|
| xs | 4px |
| sm | 8px |
| md | 12px |
| lg | 16px |
| xl | 24px |
| 2xl | 32px |

### Component Specifications

#### Popup Dimensions

| Property | Value |
|----------|-------|
| Width | 420px |
| Min Height | 500px |
| Max Height | 600px |
| Padding | 16px |

#### Button Variants

| Variant | Usage |
|---------|-------|
| Primary | Main actions (Scan, Generate) |
| Secondary | Secondary actions (Cancel, Back) |
| Ghost | Tertiary actions (Edit, Delete) |
| Icon | Icon-only buttons |

#### Tab Navigation

```
┌────────┬───────────┬─────────┬────────┬──────────┐
│ Scan   │ Variables │  Rules  │ Export │ Settings │
└────────┴───────────┴─────────┴────────┴──────────┘
```

### Wireframes

#### Main Scanner View

```
┌──────────────────────────────────────────────────┐
│ ┌────────────────────────────────────────────┐   │
│ │  TTags                              [⚙️] [🌙] │   │
│ └────────────────────────────────────────────┘   │
│                                                   │
│ ┌────────────────────────────────────────────┐   │
│ │ Account: [____________________]             │   │
│ │ Profile: [____________________]             │   │
│ │ Env:     [dev ▼]                           │   │
│ └────────────────────────────────────────────┘   │
│                                                   │
│ ┌────┬──────────┬───────┬────────┬──────────┐   │
│ │Scan│ Variables│ Rules │ Export │ Settings │   │
│ └────┴──────────┴───────┴────────┴──────────┘   │
│ ┌────────────────────────────────────────────┐   │
│ │                                            │   │
│ │   [🔍 Scan This Page]                      │   │
│ │                                            │   │
│ │   [🎯 Pick Elements Manually]              │   │
│ │                                            │   │
│ └────────────────────────────────────────────┘   │
│                                                   │
│ ┌────────────────────────────────────────────┐   │
│ │ Detected Elements                    [All ▼]│   │
│ ├────────────────────────────────────────────┤   │
│ │ 📄 Page Metadata                      ✓    │   │
│ │ 🖱️ Buttons (5)                        ✓    │   │
│ │ 🔗 Links (12)                         ✓    │   │
│ │ 📝 Forms (2)                          ✓    │   │
│ └────────────────────────────────────────────┘   │
│                                                   │
│ ┌────────────────────────────────────────────┐   │
│ │  [Generate Configuration]                   │   │
│ └────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────┘
```

#### Element List Expanded

```
┌────────────────────────────────────────────────┐
│ 🖱️ Buttons (5)                           [▼]   │
├────────────────────────────────────────────────┤
│ ☑️  #signup-btn                                │
│     "Sign Up Now"                              │
│     button.btn.btn-primary                     │
│                                          [📍]  │
├────────────────────────────────────────────────┤
│ ☑️  #login-btn                                 │
│     "Login"                                    │
│     button.btn.btn-secondary                   │
│                                          [📍]  │
├────────────────────────────────────────────────┤
│ ☐  .close-modal                                │
│     "×"                                        │
│     button.close                               │
│                                          [📍]  │
└────────────────────────────────────────────────┘
```

#### Export View

```
┌──────────────────────────────────────────────────┐
│ ┌────┬──────────┬───────┬────────┬──────────┐   │
│ │Scan│ Variables│ Rules │ Export │ Settings │   │
│ └────┴──────────┴───────┴────────┴──────────┘   │
│                                                   │
│ ┌──────────┬───────────┬──────────┬──────────┐  │
│ │utag_data │ Events.js │ Variables│ Rules    │  │
│ └──────────┴───────────┴──────────┴──────────┘  │
│ ┌────────────────────────────────────────────┐   │
│ │ var utag_data = {                          │   │
│ │   page_name: document.title,               │   │
│ │   page_url: window.location.href,          │   │
│ │   page_path: window.location.pathname,     │   │
│ │   referrer: document.referrer,             │   │
│ │   event_name: "page_view"                  │   │
│ │ };                                         │   │
│ │                                            │   │
│ │                                            │   │
│ └────────────────────────────────────────────┘   │
│                                                   │
│ ┌──────────────┐ ┌──────────────┐                │
│ │ [📋 Copy]    │ │ [💾 Download]│                │
│ └──────────────┘ └──────────────┘                │
│                                                   │
│ ┌────────────────────────────────────────────┐   │
│ │ [📦 Download All as ZIP]                    │   │
│ └────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────┘
```

---

## Data Models

### Core Types

```typescript
// Configuration
interface TealiumConfig {
  accountName: string;
  profileName: string;
  environment: 'dev' | 'qa' | 'prod';
}

// Scanned Element
interface ScannedElement {
  id: string;
  type: 'button' | 'link' | 'form' | 'input' | 'custom';
  selector: string;
  text: string;
  attributes: Record<string, string>;
  isSelected: boolean;
  trackingName: string;
  eventName: string;
}

// Page Metadata
interface PageMetadata {
  pageTitle: string;
  pageUrl: string;
  pagePath: string;
  referrer: string;
  canonical: string;
  metaDescription: string;
}

// Scan Results
interface ScanResults {
  metadata: PageMetadata;
  elements: {
    buttons: ScannedElement[];
    links: ScannedElement[];
    forms: FormElement[];
  };
  timestamp: number;
  url: string;
}

// Form Element
interface FormElement extends ScannedElement {
  fields: FormField[];
  action: string;
  method: string;
}

interface FormField {
  name: string;
  type: string;
  required: boolean;
}

// Tealium Variable
interface TealiumVariable {
  name: string;
  type: 'UDO' | 'QueryString' | 'Cookie' | 'JavaScript';
  description: string;
  defaultValue?: string;
  mappedTo?: string;
}

// Load Rule
interface LoadRule {
  name: string;
  conditions: RuleCondition[];
  logic: 'AND' | 'OR';
}

interface RuleCondition {
  variable: string;
  operator: 'equals' | 'contains' | 'starts_with' | 'ends_with' | 'regex';
  value: string;
}

// Generated Output
interface GeneratedOutput {
  dataLayer: string;
  eventTracking: string;
  variables: TealiumVariable[];
  loadRules: LoadRule[];
  implementationGuide: string;
}

// Project
interface Project {
  id: string;
  name: string;
  config: TealiumConfig;
  scanResults: ScanResults;
  generatedOutput: GeneratedOutput;
  createdAt: number;
  updatedAt: number;
}
```

---

## API Specifications

### Message Types (Popup ↔ Content Script)

```typescript
// Message Types
type MessageType =
  | 'SCAN_PAGE'
  | 'SCAN_COMPLETE'
  | 'START_PICKER'
  | 'STOP_PICKER'
  | 'ELEMENT_SELECTED'
  | 'HIGHLIGHT_ELEMENT'
  | 'CLEAR_HIGHLIGHTS'
  | 'INJECT_TEST_CODE'
  | 'GET_PAGE_STATE';

// Message Structure
interface Message<T = unknown> {
  type: MessageType;
  payload: T;
  timestamp: number;
}

// Scan Page Request
interface ScanPageRequest {
  options: {
    includeButtons: boolean;
    includeLinks: boolean;
    includeForms: boolean;
    includeCustom: boolean;
  };
}

// Scan Page Response
interface ScanPageResponse {
  success: boolean;
  results: ScanResults;
  error?: string;
}
```

### Storage Schema

```typescript
// Chrome Storage Structure
interface StorageSchema {
  // Sync storage (synced across devices)
  sync: {
    settings: {
      theme: 'light' | 'dark' | 'system';
      namingConvention: 'snake_case' | 'camelCase';
      defaultEnvironment: 'dev' | 'qa' | 'prod';
    };
    recentProfiles: TealiumConfig[];
  };

  // Local storage (device-specific)
  local: {
    projects: Project[];
    currentProject: string | null;
    scanHistory: ScanResults[];
  };
}
```

---

## Security Considerations

### Data Privacy

| Concern | Mitigation |
|---------|------------|
| PII in forms | Never capture form field values, only names |
| URL parameters | Strip sensitive query params before storage |
| Credentials | Never store Tealium credentials |
| Local storage | Encrypt sensitive project data |

### Permissions

| Permission | Reason | Scope |
|------------|--------|-------|
| `activeTab` | Access current tab for scanning | Current tab only |
| `storage` | Save projects and settings | Extension only |
| `scripting` | Inject content scripts | User-initiated only |

### Content Security

| Measure | Implementation |
|---------|----------------|
| CSP | Strict Content Security Policy in manifest |
| XSS Prevention | Sanitize all user inputs |
| Code Injection | Never eval() user-provided code |

---

## Testing Strategy

### Test Pyramid

```
         ┌───────────┐
         │   E2E     │  10%
         │   Tests   │
         ├───────────┤
         │Integration│  30%
         │   Tests   │
         ├───────────┤
         │   Unit    │  60%
         │   Tests   │
         └───────────┘
```

### Test Categories

| Category | Tools | Coverage Target |
|----------|-------|-----------------|
| Unit | Vitest | 80%+ |
| Integration | Vitest + Testing Library | 70%+ |
| E2E | Playwright | Critical paths |
| Visual | Chromatic | UI components |

### Key Test Scenarios

1. **Scanner Tests**
   - Detects all button types
   - Detects all link types
   - Handles forms with various field types
   - Works on SPA pages
   - Handles dynamically loaded content

2. **Generator Tests**
   - Generates valid JavaScript syntax
   - Produces correct utag_data structure
   - Creates proper event tracking code
   - Generates valid load rule conditions

3. **UI Tests**
   - Tab navigation works correctly
   - Form validation displays errors
   - Copy/download functions work
   - Theme switching persists

---

## Deployment Guide

### Build Process

```bash
# Install dependencies
npm install

# Development build with hot reload
npm run dev

# Production build
npm run build

# Package for Chrome Web Store
npm run package
```

### Chrome Web Store Submission

| Requirement | Status |
|-------------|--------|
| Manifest V3 | Required |
| Privacy Policy | Required |
| Store Listing | Required |
| Screenshots | 1280x800 or 640x400 |
| Icon Sizes | 16, 48, 128 |

### Version Strategy

| Type | Example | Description |
|------|---------|-------------|
| Major | 2.0.0 | Breaking changes |
| Minor | 1.1.0 | New features |
| Patch | 1.0.1 | Bug fixes |

---

## Roadmap

### Phase 1: MVP (v1.0) - COMPLETED

- [x] Project setup (Vite + React + TypeScript + Tailwind)
- [x] Chrome Extension manifest (Manifest V3)
- [x] Core UI components (Button, Input, Select, Tabs, Checkbox, Badge, Toast, CodeBlock)
- [x] Popup layout with tabbed navigation
- [x] Configuration panel (Account, Profile, Environment)
- [x] Page scanner (Content Script)
  - [x] Button detection
  - [x] Link detection
  - [x] Form detection with field extraction
  - [x] Page metadata extraction
- [x] Element highlighter overlay
- [x] Element picker tool
- [x] Data layer generator (utag_data.js)
- [x] Event tracking generator (click & form tracking)
- [x] Variable generator (JSON export)
- [x] Load rule generator (JSON export)
- [x] Export functionality with code preview
- [x] Message bus (Popup <-> Content Script communication)
- [x] Theme support (Light/Dark/System)
- [x] Zustand state management

### Phase 2: Enhanced Features (v1.1)

- [ ] Visual element picker
- [ ] Load rule builder
- [ ] Project save/load
- [ ] Validation engine

### Phase 3: Advanced (v1.2)

- [ ] SPA support
- [ ] Custom event builder
- [ ] Multiple tag templates
- [ ] Team collaboration features

### Phase 4: Enterprise (v2.0)

- [ ] Tealium API integration
- [ ] Cloud sync
- [ ] Advanced analytics
- [ ] Custom integrations

---

## Appendix

### Glossary

| Term | Definition |
|------|------------|
| **utag_data** | Tealium's universal data object that holds page-level data |
| **UDO** | Universal Data Object - Tealium's data layer variable type |
| **Load Rule** | Conditions that determine when a tag should fire |
| **utag.link()** | Tealium function to track non-page-view events |
| **utag.view()** | Tealium function to track virtual page views |

### References

- [Tealium iQ Documentation](https://docs.tealium.com/iq-tag-management/)
- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

---

**Document Version:** 1.0.0
**Created:** January 2026
**Author:** TTags Development Team
