import { BrandConfig } from '../../partner-ecosystem/brand-resolver';

/**
 * Utility to inject resolved branding metadata into the browser DOM.
 */
export const injectBranding = (config: BrandConfig) => {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  
  // Dynamically set CSS variables for Tailwind/Shadcn components
  root.style.setProperty('--primary', config.primaryColor);
  root.style.setProperty('--secondary', config.secondaryColor);
  root.style.setProperty('--font-family', config.fontFamily);
  
  // Update browser-level metadata
  const favicon = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
  if (favicon) favicon.href = config.faviconUrl;
  
  document.title = `${config.customDomain} | AI Voice Portal`;
};
