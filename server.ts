import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import * as cheerio from 'cheerio';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper to slugify text
  function slugify(text: string) {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // API Endpoint 1: Search CifraClub
  app.get('/api/cifraclub/search', async (req, res) => {
    try {
      const query = (req.query.q as string || '').trim();
      if (!query) {
        return res.status(400).json({ error: 'Termo de busca não fornecido' });
      }

      const results: Array<{ title: string; artist: string; url: string }> = [];

      // Query DuckDuckGo for CifraClub song pages
      try {
        const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(`site:cifraclub.com.br ${query}`)}`;
        const response = await fetch(searchUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
          }
        });

        if (response.ok) {
          const html = await response.text();
          const $ = cheerio.load(html);

          $('.result__body').each((_, el) => {
            const titleText = $(el).find('.result__title').text().trim();
            const rawUrl = $(el).find('a.result__url').attr('href') || $(el).find('.result__url').text().trim();

            let cleanUrl = '';
            if (rawUrl.includes('uddg=')) {
              const match = rawUrl.match(/uddg=([^&]+)/);
              if (match) cleanUrl = decodeURIComponent(match[1]);
            } else if (rawUrl.startsWith('http')) {
              cleanUrl = rawUrl;
            }

            if (cleanUrl && cleanUrl.includes('cifraclub.com.br/')) {
              try {
                const parsed = new URL(cleanUrl);
                const path = parsed.pathname.replace(/^\/|\/$/g, '');
                const parts = path.split('/');

                if (
                  parts.length === 2 &&
                  !path.includes('forum') &&
                  !path.includes('letra') &&
                  !path.includes('musicas') &&
                  !path.includes('videoaulas')
                ) {
                  let title = titleText.replace(/-\s*Cifra\s*Club/i, '').trim();
                  let artist = 'CifraClub';

                  if (title.includes('-')) {
                    const p = title.split('-');
                    title = p[0].trim();
                    artist = p[1].trim();
                  }

                  if (!results.some(r => r.url === cleanUrl)) {
                    results.push({ title, artist, url: cleanUrl });
                  }
                }
              } catch {}
            }
          });
        }
      } catch (e: any) {
        console.warn('DuckDuckGo search fallback warn:', e.message);
      }

      // Fallback: If search results are empty, generate direct slug URL candidate
      if (results.length === 0) {
        const parts = query.split(' ');
        if (parts.length >= 2) {
          const artistSlug = slugify(parts[0]);
          const songSlug = slugify(parts.slice(1).join(' '));
          results.push({
            title: query,
            artist: parts[0],
            url: `https://www.cifraclub.com.br/${artistSlug}/${songSlug}/`
          });
        }
      }

      return res.json({ results });
    } catch (err: any) {
      console.error('Erro na API de busca CifraClub:', err.message);
      return res.status(500).json({ error: 'Erro ao buscar no CifraClub. Tente colar o link direto da cifra.' });
    }
  });

  // API Endpoint 2: Fetch and Extract CifraClub Tab
  app.get('/api/cifraclub/fetch', async (req, res) => {
    try {
      let targetUrl = (req.query.url as string || '').trim();
      if (!targetUrl) {
        return res.status(400).json({ error: 'URL do CifraClub não fornecida' });
      }

      // Format URL
      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        targetUrl = `https://www.cifraclub.com.br/${targetUrl.replace(/^\/+/, '')}`;
      }

      if (!targetUrl.includes('cifraclub.com.br')) {
        return res.status(400).json({ error: 'Por favor, insira um link válido do site cifraclub.com.br' });
      }

      // Ensure trailing slash for standard CifraClub URL structure
      if (!targetUrl.endsWith('/')) {
        targetUrl += '/';
      }

      // Helper to fetch and parse
      async function tryFetchUrl(urlToFetch: string) {
        const response = await fetch(urlToFetch, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            'Cache-Control': 'no-cache'
          }
        });

        if (!response.ok) return null;

        const html = await response.text();
        const $ = cheerio.load(html);

        // Check if page has pre or cifra content
        let cifraContainer = $('pre.cifra_cnt');
        if (!cifraContainer.length) cifraContainer = $('pre');
        if (!cifraContainer.length) return null;

        let title = $('.cifra-title').text().trim() || $('h1.t1').text().trim() || $('h1').first().text().trim() || '';
        let artist = $('.cifra-artist').text().trim() || $('h2.t3').text().trim() || $('a.cifra-artist').text().trim() || '';

        if (!title || !artist) {
          const ogTitle = $('meta[property="og:title"]').attr('content') || $('title').text() || '';
          if (ogTitle.includes('-')) {
            const parts = ogTitle.split('|')[0].split('-');
            if (parts.length >= 2) {
              if (!title) title = parts[0].trim();
              if (!artist) artist = parts[1].trim();
            }
          }
        }

        let detectedKey = $('#cifra_tom a').text().trim() || $('#cifra_tom').text().trim() || $('span#cifra_tom').text().trim() || '';
        detectedKey = detectedKey.replace(/^Tom:\s*/i, '').trim();

        const pre = cifraContainer.first().clone();
        pre.find('b').each((_, el) => {
          const chordText = $(el).text();
          $(el).replaceWith(chordText);
        });

        pre.find('script, style, iframe, .tablatura, .tablatura_cnt').remove();

        let rawCifraText = pre.text().replace(/\r\n/g, '\n').replace(/\n{4,}/g, '\n\n').trim();

        if (!rawCifraText) return null;

        return {
          title: title || 'Cifra do CifraClub',
          artist: artist || '',
          key: detectedKey || '',
          cifra: rawCifraText,
          sourceUrl: urlToFetch
        };
      }

      // First attempt
      let result = await tryFetchUrl(targetUrl);

      // Retry with common duo format if failed (e.g., chitaozinho-xororo -> chitaozinho-e-xororo)
      if (!result && targetUrl.includes('-')) {
        const altUrl = targetUrl.replace(/([a-z0-9]+)-([a-z0-9]+)\/([a-z0-9-]+)\/$/, '$1-e-$2/$3/');
        if (altUrl !== targetUrl) {
          result = await tryFetchUrl(altUrl);
        }
      }

      if (!result) {
        return res.status(404).json({ error: 'Cifra não encontrada no CifraClub. Verifique o link e tente novamente.' });
      }

      return res.json(result);
    } catch (err: any) {
      console.error('Erro ao buscar cifra do CifraClub:', err.message);
      return res.status(500).json({ error: 'Não foi possível importar a cifra do CifraClub no momento. Verifique o link fornecido.' });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
