# TTags - Tealium iQ Tagging Chrome Extension

A Chrome extension for testing and automating Tealium iQ implementations with Solution Design Reference (SDR) integration.

## Features

- **Tealium Injection**: Inject Tealium utag.js into any page (bypasses CSP)
- **SDR Import**: Import Solution Design Reference from Excel/CSV files
- **Auto-Enrich**: Automatically populate data layer variables based on SDR when clicking elements
- **Quick Fire**: Manually fire utag.link/utag.view calls with custom data
- **Tag Monitoring**: Intercept and monitor all utag calls on the page
- **Page Scanner**: Scan pages for trackable elements

## Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Load in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Usage

### Basic Setup

1. Open the TTags extension popup
2. Go to **Settings** tab and configure:
   - Account Name (e.g., `indegene-sandbox`)
   - Profile Name (e.g., `main`)
   - Environment (dev/qa/prod)

### Injecting Tealium

1. Navigate to the website you want to test
2. Click **Inject Tealium** button
3. Wait for "Tealium Loaded" confirmation

### Using Auto-Enrich

1. Import your SDR Excel file (click "Import CSV/Excel" in Solution Design section)
2. After Tealium is injected, toggle **Auto-Enrich** to "On"
3. Click any element on the page - TTags will automatically:
   - Detect the event type (link click, download, video, form, etc.)
   - Extract relevant variables (link_text, link_href, page_name, etc.)
   - Fire utag.link() with all the enriched data

### SDR Variable Mapping

The extension maps SDR variables to Adobe Analytics:

| Variable | Adobe Mapping |
|----------|---------------|
| page_name | evar17/prop17 |
| site_section1-4 | evar1-4/prop1-4 |
| link_text | evar26/prop26 |
| link_location | evar27/prop27 |
| link_href | evar35 |
| download_name | evar23/prop23 |
| video_name | evar21/prop21 |
| form_name | evar30/prop30 |
| accordion_text | evar29/prop29 |

### Event Types

| Click Type | Event Name | Adobe Event |
|------------|------------|-------------|
| Generic link | generic_link_click | event3 |
| PDF/Download | pdf_download | event1 |
| External link | exit_link | event15 |
| Video | video_tracking | event6-10 |
| Form interaction | form_interaction | event18 |
| Form submit | form_submit_attempt | event4 |
| Accordion | accordion_click | event21 |
| Search result | internal_search_result_clicked | event22 |
| Social share | social_share | event19 |

## Development

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Watch mode (popup only)
npm run dev
```

## Project Structure

```
src/
├── background/          # Service worker (handles CSP bypass)
├── content/             # Content scripts
│   ├── scanner/         # Page scanner
│   ├── picker/          # Element picker
│   ├── overlay/         # Element highlighter
│   └── tealium/         # Tealium service & Auto-Enrich
├── core/
│   ├── extractors/      # Data extraction utilities
│   ├── generators/      # Code generators
│   └── parsers/         # SDR parsers
├── popup/               # React popup UI
│   ├── components/      # UI components
│   └── stores/          # Zustand state stores
└── shared/              # Shared types, utils, messaging
```

## Tech Stack

- TypeScript
- React 18
- Zustand (state management)
- Tailwind CSS
- Vite (bundler)
- esbuild (content script bundler)
- xlsx (Excel parsing)

## License

MIT
