/**
 * TTags - Auto Enrich Service
 * Automatically enriches Tealium data layer with SDR-defined variables
 * Intercepts clicks and populates utag_data before Tealium fires
 *
 * Variable names match the SDR exactly:
 * - link_text (evar26/prop26)
 * - link_location (evar27/prop27)
 * - link_href (evar35)
 * - download_name (evar23/prop23)
 * - video_name (evar21/prop21)
 * - form_name (evar30/prop30)
 * - accordion_text (evar29/prop29)
 * - social_interaction (evar22/prop22)
 * - social_share_item (evar33/prop33)
 * - internal_keyword (evar11/prop11)
 * - search_result_clicked_text (evar32/prop32)
 */

import type { SolutionDesign } from '@shared/types';

// =============================================================================
// Types
// =============================================================================

interface EnrichmentConfig {
  solutionDesign: SolutionDesign;
  enabled: boolean;
}

interface ExtractedData {
  [key: string]: string | number | boolean | null;
}

interface ClickContext {
  element: Element;
  tagName: string;
  href?: string;
  text: string;
  id?: string;
  className?: string;
  dataAttributes: Record<string, string>;
  isForm: boolean;
  isDownload: boolean;
  isExternal: boolean;
  isVideo: boolean;
  isSocial: boolean;
  isAccordion: boolean;
  isSearchResult: boolean;
}

// =============================================================================
// Auto Enrich Service
// =============================================================================

export class AutoEnrichService {
  private config: EnrichmentConfig | null = null;
  private isActive = false;
  private clickHandler: ((e: MouseEvent) => void) | null = null;
  private submitHandler: ((e: Event) => void) | null = null;

  /**
   * Start auto-enrichment with given SDR
   */
  start(solutionDesign: SolutionDesign): void {
    if (this.isActive) {
      this.stop();
    }

    this.config = {
      solutionDesign,
      enabled: true,
    };

    // Add click interceptor at capture phase (before Tealium sees it)
    this.clickHandler = (e: MouseEvent) => this.handleClick(e);
    document.addEventListener('click', this.clickHandler, true);

    // Also intercept form submits
    this.submitHandler = (e: Event) => this.handleFormSubmit(e as SubmitEvent);
    document.addEventListener('submit', this.submitHandler, true);

    this.isActive = true;
    console.log('TTags: Auto-enrich started with', solutionDesign.variables.length, 'variables');
  }

  /**
   * Stop auto-enrichment
   */
  stop(): void {
    if (this.clickHandler) {
      document.removeEventListener('click', this.clickHandler, true);
      this.clickHandler = null;
    }
    if (this.submitHandler) {
      document.removeEventListener('submit', this.submitHandler, true);
      this.submitHandler = null;
    }
    this.isActive = false;
    this.config = null;
    console.log('TTags: Auto-enrich stopped');
  }

  /**
   * Check if auto-enrich is active
   */
  isEnabled(): boolean {
    return this.isActive;
  }

  /**
   * Handle click events
   */
  private handleClick(e: MouseEvent): void {
    if (!this.config?.enabled || !this.config.solutionDesign) return;

    const target = e.target as Element;
    if (!target) return;

    // Find the actual clickable element (might be nested)
    const clickable = this.findClickableElement(target);
    if (!clickable) return;

    // Analyze the click context
    const context = this.analyzeClickContext(clickable);

    // Determine event type from SDR
    const eventType = this.determineEventType(context);

    // Extract data based on SDR variables
    const data = this.extractDataForEvent(eventType, context);

    // Inject data into utag_data
    this.injectData(data, eventType);

    console.log('TTags: Auto-enriched click', eventType, data);
  }

  /**
   * Handle form submit events
   */
  private handleFormSubmit(e: SubmitEvent): void {
    if (!this.config?.enabled || !this.config.solutionDesign) return;

    const form = e.target as HTMLFormElement;
    if (!form) return;

    const data = this.extractFormData(form);
    this.injectData(data, 'form_submit_attempt');

    console.log('TTags: Auto-enriched form submit', data);
  }

  /**
   * Find the actual clickable element (traverse up to find a, button, etc.)
   */
  private findClickableElement(target: Element): Element | null {
    let current: Element | null = target;

    while (current && current !== document.body) {
      const tagName = current.tagName.toLowerCase();
      if (
        tagName === 'a' ||
        tagName === 'button' ||
        tagName === 'input' ||
        current.getAttribute('role') === 'button' ||
        current.hasAttribute('onclick') ||
        current.hasAttribute('data-track')
      ) {
        return current;
      }
      current = current.parentElement;
    }

    return target; // Return original if nothing specific found
  }

  /**
   * Analyze the context of a clicked element
   */
  private analyzeClickContext(element: Element): ClickContext {
    const tagName = element.tagName.toLowerCase();
    const href = element.getAttribute('href') || '';
    const text = element.textContent?.trim().substring(0, 100) || '';

    // Collect data attributes
    const dataAttributes: Record<string, string> = {};
    Array.from(element.attributes).forEach(attr => {
      if (attr.name.startsWith('data-')) {
        dataAttributes[attr.name.replace('data-', '')] = attr.value;
      }
    });

    // Determine link characteristics
    const isExternal = href.startsWith('http') && !href.includes(window.location.hostname);
    const isDownload = /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar|csv)$/i.test(href);
    const isVideo = tagName === 'video' ||
                    element.closest('video') !== null ||
                    /youtube|vimeo|wistia/i.test(href) ||
                    element.closest('[class*="video"], [data-video]') !== null;
    const isSocial = /facebook|twitter|linkedin|instagram|youtube|tiktok|share/i.test(href) ||
                     element.closest('[class*="social"], [data-social]') !== null;
    const isForm = tagName === 'input' || (tagName === 'button' && element.closest('form') !== null);
    const isAccordion = element.closest('.accordion, .faq, [data-accordion], [class*="accordion"], [class*="collapse"], [class*="expand"]') !== null;
    const isSearchResult = element.closest('.search-results, [data-search-result], [class*="search-result"]') !== null;

    return {
      element,
      tagName,
      href: href || undefined,
      text,
      id: element.id || undefined,
      className: element.className || undefined,
      dataAttributes,
      isForm,
      isDownload,
      isExternal,
      isVideo,
      isSocial,
      isAccordion,
      isSearchResult,
    };
  }

  /**
   * Determine SDR event type based on click context
   */
  private determineEventType(context: ClickContext): string {
    if (context.isDownload) return 'pdf_download';
    if (context.isExternal) return 'exit_link';
    if (context.isVideo) return 'video_tracking';
    if (context.isSocial && context.href?.includes('share')) return 'social_share';
    if (context.isSocial) return 'social_interaction';
    if (context.isAccordion) return 'accordion_click';
    if (context.isSearchResult) return 'internal_search_result_clicked';
    if (context.isForm) return 'form_interaction';

    return 'generic_link_click';
  }

  /**
   * Extract data based on SDR variables for a given event type
   */
  private extractDataForEvent(eventType: string, context: ClickContext): ExtractedData {
    const data: ExtractedData = {};

    if (!this.config?.solutionDesign) return data;

    // Always extract common page-level variables (matches SDR exactly)
    this.extractPageVariables(data);

    // Extract event-specific variables based on SDR naming
    switch (eventType) {
      case 'pdf_download':
        this.extractDownloadVariables(data, context);
        data.tealium_event = 'pdf_download';
        data.event_name = 'pdf_download';
        break;

      case 'exit_link':
        this.extractLinkVariables(data, context);
        data.tealium_event = 'exit_link';
        data.event_name = 'exit_link';
        break;

      case 'video_tracking':
        this.extractVideoVariables(data, context);
        data.tealium_event = 'video_tracking';
        data.event_name = 'video_tracking';
        break;

      case 'social_share':
        this.extractSocialVariables(data, context);
        data.social_share_item = context.text || context.href || '';
        data.tealium_event = 'social_share';
        data.event_name = 'social_share';
        break;

      case 'social_interaction':
        this.extractSocialVariables(data, context);
        data.tealium_event = 'social_interaction';
        data.event_name = 'social_interaction';
        break;

      case 'accordion_click':
        this.extractAccordionVariables(data, context);
        data.tealium_event = 'accordion_click';
        data.event_name = 'accordion_click';
        break;

      case 'internal_search_result_clicked':
        this.extractSearchVariables(data, context);
        data.tealium_event = 'internal_search_result_clicked';
        data.event_name = 'internal_search_result_clicked';
        break;

      case 'form_interaction':
        this.extractFormInteractionVariables(data, context);
        data.tealium_event = 'form_interaction';
        data.event_name = 'form_interaction';
        break;

      default: // generic_link_click
        this.extractLinkVariables(data, context);
        data.tealium_event = 'generic_link_click';
        data.event_name = 'generic_link_click';
    }

    // Find matching SDR event and add adobe events
    const sdrEvent = this.findSDREvent(eventType);
    if (sdrEvent?.adobeEvents && sdrEvent.adobeEvents.length > 0) {
      data.adobe_events = sdrEvent.adobeEvents.join(',');
    }

    return data;
  }

  /**
   * Find SDR event by name (handles various naming formats)
   */
  private findSDREvent(eventType: string) {
    if (!this.config?.solutionDesign) return null;

    const normalizedType = eventType.toLowerCase().replace(/_/g, ' ');

    return this.config.solutionDesign.events.find(e => {
      const normalizedName = e.name.toLowerCase().replace(/_/g, ' ');
      return normalizedName === normalizedType ||
             normalizedName.includes(normalizedType) ||
             normalizedType.includes(normalizedName);
    });
  }

  /**
   * Extract common page-level variables (SDR naming: page_name, channel, site_section1-4, etc.)
   */
  private extractPageVariables(data: ExtractedData): void {
    // Page name (evar17/prop17)
    data.page_name = document.title || 'Untitled';

    // Channel (s.channel)
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    data.channel = pathParts[0] || 'home';

    // Site sections 1-4 (evar1-4/prop1-4)
    if (pathParts.length > 0) data.site_section1 = pathParts[0];
    if (pathParts.length > 1) data.site_section2 = pathParts[1];
    if (pathParts.length > 2) data.site_section3 = pathParts[2];
    if (pathParts.length > 3) data.site_section4 = pathParts[3];

    // Page type (s.pageType)
    data.page_type = this.determinePageType(pathParts);

    // URL variables (evar10/prop10, evar31/prop31, evar34/prop34)
    data.page_url_qs = window.location.href;
    data.page_url_wqs = window.location.origin + window.location.pathname;
    data.query_string = window.location.search || '';

    // Server/hostname (s.server)
    data.hostname = window.location.hostname;

    // Hierarchy (s.hier1) - full breadcrumb path
    data.hierarchy = pathParts.join(' > ') || 'home';

    // Previous page/referrer (evar18/prop18, prop45, prop86)
    if (document.referrer) {
      data.previous_page = document.referrer;
      data.referrer = document.referrer;
    }

    // Hit timestamp (prop46)
    data.hit_timestamp = new Date().toISOString();

    // User agent (evar47/prop47)
    data.user_agent = navigator.userAgent;

    // Device type (evar51)
    data.device_type = this.detectDeviceType();

    // Tealium profile info (prop35/prop36)
    data.tealium_profile = 'ttags_auto_enrich';
    data.tealium_version = '1.0';
  }

  /**
   * Determine page type heuristically
   */
  private determinePageType(pathParts: string[]): string {
    const path = window.location.pathname.toLowerCase();

    if (path === '/' || path === '') return 'homepage';
    if (path.includes('search') || window.location.search.includes('q=')) return 'search_results';
    if (path.includes('product') || path.includes('item')) return 'product';
    if (path.includes('category') || path.includes('collection')) return 'category';
    if (path.includes('cart') || path.includes('basket')) return 'cart';
    if (path.includes('checkout')) return 'checkout';
    if (path.includes('contact') || path.includes('support')) return 'support';
    if (path.includes('form')) return 'form';
    if (path.includes('article') || path.includes('blog') || path.includes('news')) return 'article';
    if (pathParts.length === 1) return 'landing';

    return 'content';
  }

  /**
   * Detect device type
   */
  private detectDeviceType(): string {
    const ua = navigator.userAgent.toLowerCase();
    if (/ipad|tablet|playbook|silk/i.test(ua)) return 'tablet';
    if (/mobile|iphone|ipod|android|blackberry|mini|windows\sce|palm/i.test(ua)) return 'mobile';
    return 'desktop';
  }

  /**
   * Extract link-specific variables (SDR naming)
   * link_text (evar26/prop26), link_location (evar27/prop27), link_href (evar35)
   */
  private extractLinkVariables(data: ExtractedData, context: ClickContext): void {
    // link_text (evar26/prop26) - the visible text of the link
    data.link_text =
      context.dataAttributes['track-name'] ||
      context.dataAttributes['analytics-name'] ||
      context.dataAttributes['link-name'] ||
      context.element.getAttribute('aria-label') ||
      context.text ||
      'no link text';

    // link_href (evar35) - the URL of the link
    if (context.href) {
      data.link_href = context.href;
    }

    // link_location (evar27/prop27) - where on the page the link is located
    const region = context.element.closest('header, footer, nav, main, aside, .hero, .sidebar, .content, [role="navigation"], [role="banner"], [role="contentinfo"]');
    if (region) {
      const regionTag = region.tagName.toLowerCase();
      const regionClass = region.className?.split(' ')[0] || '';
      data.link_location = regionClass || regionTag || 'body';
    } else {
      data.link_location = 'body';
    }
  }

  /**
   * Extract download variables (SDR naming)
   * download_name (evar23/prop23), download_type (evar36)
   */
  private extractDownloadVariables(data: ExtractedData, context: ClickContext): void {
    // Also get basic link variables
    this.extractLinkVariables(data, context);

    if (context.href) {
      const filename = context.href.split('/').pop() || '';
      const extension = filename.split('.').pop()?.toLowerCase() || '';

      // download_name (evar23/prop23)
      data.download_name = filename;

      // download_type (evar36) - pdf, doc, xls, etc.
      data.download_type = extension;
    }
  }

  /**
   * Extract video variables (SDR naming)
   * video_name (evar21/prop21)
   */
  private extractVideoVariables(data: ExtractedData, context: ClickContext): void {
    this.extractLinkVariables(data, context);

    // video_name (evar21/prop21)
    const video = context.element.closest('video') || document.querySelector('video');
    if (video) {
      data.video_name =
        video.getAttribute('title') ||
        video.getAttribute('data-title') ||
        video.getAttribute('data-video-name') ||
        context.text ||
        'Unknown Video';
    } else {
      // Try to get from data attributes or text
      data.video_name =
        context.dataAttributes['video-name'] ||
        context.dataAttributes['title'] ||
        context.text ||
        'Unknown Video';
    }
  }

  /**
   * Extract social variables (SDR naming)
   * social_interaction (evar22/prop22), social_share_item (evar33/prop33)
   */
  private extractSocialVariables(data: ExtractedData, context: ClickContext): void {
    this.extractLinkVariables(data, context);

    // Detect which social platform
    const href = context.href?.toLowerCase() || '';
    let platform = 'unknown';

    if (href.includes('facebook')) platform = 'facebook';
    else if (href.includes('twitter') || href.includes('x.com')) platform = 'twitter';
    else if (href.includes('linkedin')) platform = 'linkedin';
    else if (href.includes('instagram')) platform = 'instagram';
    else if (href.includes('youtube')) platform = 'youtube';
    else if (href.includes('tiktok')) platform = 'tiktok';
    else if (href.includes('pinterest')) platform = 'pinterest';
    else if (href.includes('whatsapp')) platform = 'whatsapp';
    else if (href.includes('email') || href.includes('mailto')) platform = 'email';

    // social_interaction (evar22/prop22)
    data.social_interaction = platform;
  }

  /**
   * Extract accordion variables (SDR naming)
   * accordion_text (evar29/prop29)
   */
  private extractAccordionVariables(data: ExtractedData, context: ClickContext): void {
    // accordion_text (evar29/prop29)
    data.accordion_text =
      context.dataAttributes['accordion-title'] ||
      context.dataAttributes['title'] ||
      context.element.querySelector('.accordion-header, .accordion-title, [class*="header"], [class*="title"]')?.textContent?.trim() ||
      context.text ||
      'Unknown Accordion';

    // Also include link location
    data.link_location = 'accordion';
    data.link_text = data.accordion_text;
  }

  /**
   * Extract search result variables (SDR naming)
   * internal_keyword (evar11/prop11), search_result_clicked_text (evar32/prop32), search_count (evar12/prop12)
   */
  private extractSearchVariables(data: ExtractedData, context: ClickContext): void {
    this.extractLinkVariables(data, context);

    // internal_keyword (evar11/prop11) - what the user searched for
    const searchInput = document.querySelector<HTMLInputElement>(
      'input[type="search"], input[name="q"], input[name="search"], input[name="query"], .search-input, [class*="search"] input'
    );
    if (searchInput?.value) {
      data.internal_keyword = searchInput.value;
    }

    // search_result_clicked_text (evar32/prop32) - the text of the clicked result
    data.search_result_clicked_text = context.text || 'Unknown Result';

    // search_count (evar12/prop12) - number of results (try to detect)
    const resultCount = document.querySelector('.search-count, .result-count, [class*="result-count"]');
    if (resultCount) {
      const countText = resultCount.textContent || '';
      const match = countText.match(/(\d+)/);
      if (match) {
        data.search_count = match[1];
      }
    }
  }

  /**
   * Extract form interaction variables (SDR naming)
   * form_name (evar30/prop30)
   */
  private extractFormInteractionVariables(data: ExtractedData, context: ClickContext): void {
    const form = context.element.closest('form');

    // form_name (evar30/prop30)
    data.form_name =
      form?.getAttribute('name') ||
      form?.getAttribute('id') ||
      form?.getAttribute('data-form-name') ||
      context.dataAttributes['form-name'] ||
      'Unknown Form';

    data.link_location = 'form';
    data.link_text = context.text || 'form button';
  }

  /**
   * Extract form-specific data for form submit
   */
  private extractFormData(form: HTMLFormElement): ExtractedData {
    const data: ExtractedData = {};

    // Extract page variables first
    this.extractPageVariables(data);

    // form_name (evar30/prop30, s.list1)
    data.form_name =
      form.getAttribute('name') ||
      form.getAttribute('id') ||
      form.getAttribute('data-form-name') ||
      'Unknown Form';

    data.link_location = 'form';

    // Event type
    data.tealium_event = 'form_submit_attempt';
    data.event_name = 'form_submit_attempt';

    return data;
  }

  /**
   * Inject extracted data and fire the tag directly
   * This ensures the data is sent to Adobe Analytics with all variables
   */
  private injectData(data: ExtractedData, eventType: string): void {
    // Determine if this should be a view or link call
    const isPageView = eventType.includes('page_load') || eventType.includes('page_view');
    const method = isPageView ? 'FIRE_VIEW_WITH_DATA' : 'FIRE_LINK_WITH_DATA';

    // Send to page script to update utag_data AND fire the tag
    window.dispatchEvent(
      new CustomEvent('ttags-to-page', {
        detail: {
          type: method,
          payload: { data, eventType },
          requestId: `enrich_${Date.now()}`,
        },
      })
    );
  }
}

// Export singleton
export const autoEnrichService = new AutoEnrichService();
