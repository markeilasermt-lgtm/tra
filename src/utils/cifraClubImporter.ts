// CifraClub Importer Utility
// Supports server-side proxy API and client-side CORS proxy fallbacks for static hosting (GitHub Pages)

export function normalizeCifraClubUrl(rawUrl: string): string {
  let url = rawUrl.trim();

  // Remove hash fragment
  if (url.includes('#')) {
    url = url.split('#')[0];
  }

  // Remove query params (unless search query)
  if (url.includes('?') && !url.includes('/?q=')) {
    url = url.split('?')[0];
  }

  // Replace mobile subdomain
  url = url.replace('m.cifraclub.com.br', 'www.cifraclub.com.br');

  // Add protocol if missing
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    if (url.startsWith('cifraclub.com.br') || url.startsWith('www.cifraclub.com.br')) {
      url = 'https://' + url;
    } else {
      url = 'https://www.cifraclub.com.br/' + url.replace(/^\/+/, '');
    }
  }

  // Remove /letra/ suffix if user pasted lyrics URL
  url = url.replace(/\/letra\/?$/, '/');

  // Ensure trailing slash for standard CifraClub URL structure
  if (!url.endsWith('/')) {
    url += '/';
  }

  return url;
}

export function parseCifraClubHtml(html: string, sourceUrl: string): {
  title: string;
  artist: string;
  key: string;
  cifra: string;
  sourceUrl: string;
} | null {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    let cifraContainer = doc.querySelector('pre.cifra_cnt');
    if (!cifraContainer) cifraContainer = doc.querySelector('pre');
    if (!cifraContainer) cifraContainer = doc.querySelector('.cifra');

    if (!cifraContainer) return null;

    let title = doc.querySelector('.cifra-title')?.textContent?.trim() ||
                doc.querySelector('h1.t1')?.textContent?.trim() ||
                doc.querySelector('h1')?.textContent?.trim() || '';

    let artist = doc.querySelector('.cifra-artist')?.textContent?.trim() ||
                 doc.querySelector('h2.t3')?.textContent?.trim() ||
                 doc.querySelector('a.cifra-artist')?.textContent?.trim() || '';

    if (!title || !artist) {
      const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || doc.title || '';
      if (ogTitle.includes('-')) {
        const parts = ogTitle.split('|')[0].split('-');
        if (parts.length >= 2) {
          if (!title) title = parts[0].trim();
          if (!artist) artist = parts[1].trim();
        }
      }
    }

    let detectedKey = doc.querySelector('#cifra_tom a')?.textContent?.trim() ||
                      doc.querySelector('#cifra_tom')?.textContent?.trim() ||
                      doc.querySelector('span#cifra_tom')?.textContent?.trim() || '';
    detectedKey = detectedKey.replace(/^Tom:\s*/i, '').trim();

    // Clone node
    const pre = cifraContainer.cloneNode(true) as HTMLElement;

    // Replace <b> tags with text content
    pre.querySelectorAll('b').forEach(b => {
      b.replaceWith(doc.createTextNode(b.textContent || ''));
    });

    // Remove script, style, ads, tab diagrams inside pre
    pre.querySelectorAll('script, style, iframe, .tablatura, .tablatura_cnt').forEach(el => el.remove());

    let rawCifraText = (pre.textContent || '')
      .replace(/\r\n/g, '\n')
      .replace(/\n{4,}/g, '\n\n')
      .trim();

    if (!rawCifraText) return null;

    return {
      title: title || 'Cifra Importada',
      artist: artist || 'CifraClub',
      key: detectedKey || '',
      cifra: rawCifraText,
      sourceUrl
    };
  } catch (err) {
    console.error('Error parsing CifraClub HTML:', err);
    return null;
  }
}

export async function fetchCifraSong(rawUrl: string): Promise<{
  title: string;
  artist: string;
  key: string;
  cifra: string;
  sourceUrl: string;
}> {
  const targetUrl = normalizeCifraClubUrl(rawUrl);

  // 1. First attempt: Server API endpoint
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`/api/cifraclub/fetch?url=${encodeURIComponent(targetUrl)}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const text = await res.text();
    if (text.trim().startsWith('{')) {
      const data = JSON.parse(text);
      if (res.ok && data.cifra) {
        return {
          title: data.title || 'Cifra Importada',
          artist: data.artist || '',
          key: data.key || '',
          cifra: data.cifra,
          sourceUrl: data.sourceUrl || targetUrl
        };
      } else if (data.error) {
        // If API explicitly returned a 404 or custom error, check fallback before throwing
        console.warn('API returned error:', data.error);
      }
    }
  } catch (e) {
    console.warn('Local API fetch failed or static environment, falling back to CORS proxies:', e);
  }

  // 2. Second attempt: Client-side CORS Proxy Fallback (Works on GitHub Pages & Static Hosts)
  const proxyEndpoints = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
    `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`
  ];

  for (const proxyUrl of proxyEndpoints) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(proxyUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const html = await res.text();
        const parsed = parseCifraClubHtml(html, targetUrl);
        if (parsed) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn(`Proxy ${proxyUrl} failed:`, err);
    }
  }

  throw new Error('Não foi possível carregar a cifra desse link. Verifique se o endereço do CifraClub está correto (ex: https://www.cifraclub.com.br/artista/musica/).');
}
