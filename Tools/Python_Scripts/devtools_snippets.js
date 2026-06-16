/**
 * SEO Quick Audit Snippets for Chrome DevTools
 * Usage: Paste into DevTools -> Sources -> Snippets, or just run in Console.
 */

// 1. SEO Quick Audit (Title, Meta Description, Canonical, H1)
console.table({
  'Title': document.title,
  'Meta Description': document.querySelector('meta[name="description"]')?.content || 'Missing',
  'Canonical': document.querySelector('link[rel="canonical"]')?.href || 'Missing',
  'H1 Count': document.querySelectorAll('h1').length,
  'H1 Text': document.querySelector('h1')?.innerText || 'Missing',
  'Robots': document.querySelector('meta[name="robots"]')?.content || 'Missing'
});

// 2. Find broken images (images without alt or broken src)
const images = document.querySelectorAll('img');
images.forEach(img => {
  if (!img.alt) console.warn('Missing Alt Text:', img.src);
  if (img.naturalWidth === 0) console.error('Broken Image:', img.src);
});

// 3. Extract Schema.org JSON-LD
const schemas = document.querySelectorAll('script[type="application/ld+json"]');
schemas.forEach((schema, index) => {
  try {
    console.log(`Schema ${index + 1}:`, JSON.parse(schema.innerText));
  } catch (e) {
    console.error(`Invalid Schema ${index + 1}:`, e);
  }
});
