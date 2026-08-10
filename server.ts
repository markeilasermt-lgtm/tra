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

  // Helper to normalize CifraClub URLs
  function normalizeCifraClubUrl(rawUrl: string): string {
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

  const POPULAR_SONGS_LIST = [
    { title: 'Tempo Perdido', artist: 'Legião Urbana', url: 'https://www.cifraclub.com.br/legiao-urbana/tempo-perdido/' },
    { title: 'Evidências', artist: 'Chitãozinho & Xororó', url: 'https://www.cifraclub.com.br/chitaozinho-e-xororo/evidencias/' },
    { title: 'Anunciação', artist: 'Alceu Valença', url: 'https://www.cifraclub.com.br/alceu-valenca/anunciacao/' },
    { title: 'Pais e Filhos', artist: 'Legião Urbana', url: 'https://www.cifraclub.com.br/legiao-urbana/pais-e-filhos/' },
    { title: 'Trem do Pantanal', artist: 'Almir Sater', url: 'https://www.cifraclub.com.br/almir-sater/trem-do-pantanal/' },
    { title: 'Primeiros Erros', artist: 'Capital Inicial', url: 'https://www.cifraclub.com.br/capital-inicial/primeiros-erros/' },
    { title: 'Se', artist: 'Djavan', url: 'https://www.cifraclub.com.br/djavan/se/' },
    { title: 'Como É Grande O Meu Amor Por Você', artist: 'Roberto Carlos', url: 'https://www.cifraclub.com.br/roberto-carlos/como-e-grande-o-meu-amor-por-voce/' },
    { title: 'Tocando Em Frente', artist: 'Almir Sater', url: 'https://www.cifraclub.com.br/almir-sater/tocando-em-frente/' },
    { title: 'Fácil', artist: 'Jota Quest', url: 'https://www.cifraclub.com.br/jota-quest/facil/' }
  ];

  // API Endpoint 1: Search CifraClub
  app.get('/api/cifraclub/search', async (req, res) => {
    try {
      const query = (req.query.q as string || '').trim();
      if (!query) {
        return res.status(400).json({ error: 'Termo de busca não fornecido' });
      }

      const results: Array<{ title: string; artist: string; url: string }> = [];
      const qClean = query.toLowerCase();

      // 1. Direct URL check
      if (query.includes('cifraclub.com.br') || (query.includes('/') && !query.includes(' '))) {
        const normUrl = normalizeCifraClubUrl(query);
        results.push({
          title: 'Link direto do CifraClub',
          artist: 'Clique para importar',
          url: normUrl
        });
      }

      // 2. Check popular songs match
      for (const song of POPULAR_SONGS_LIST) {
        if (
          song.title.toLowerCase().includes(qClean) ||
          song.artist.toLowerCase().includes(qClean) ||
          qClean.includes(song.title.toLowerCase())
        ) {
          if (!results.some(r => r.url === song.url)) {
            results.push(song);
          }
        }
      }

      // 3. Candidate URL generation from query words
      const words = query.trim().split(/\s+/);
      if (words.length >= 2) {
        const candidates: Array<{ artist: string; song: string }> = [
          { artist: slugify(words[0]), song: slugify(words.slice(1).join(' ')) }
        ];

        if (words.length >= 3) {
          candidates.push({ artist: slugify(words.slice(0, 2).join(' ')), song: slugify(words.slice(2).join(' ')) });
          candidates.push({ artist: slugify(words.slice(0, words.length - 1).join(' ')), song: slugify(words[words.length - 1]) });
        }

        for (const cand of candidates) {
          if (!cand.artist || !cand.song) continue;
          const testUrl = `https://www.cifraclub.com.br/${cand.artist}/${cand.song}/`;
          if (results.some(r => r.url === testUrl)) continue;

          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2000);
            const response = await fetch(testUrl, {
              signal: controller.signal,
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
              }
            });
            clearTimeout(timeoutId);

            if (response.ok && !response.url.includes('/letra/')) {
              const html = await response.text();
              const $ = cheerio.load(html);
              if ($('pre').length > 0) {
                let title = $('.cifra-title').text().trim() || $('h1').first().text().trim();
                let artist = $('.cifra-artist').text().trim() || $('a.cifra-artist').text().trim();
                if (!artist) {
                  const ogTitle = $('meta[property="og:title"]').attr('content') || $('title').text();
                  const parts = ogTitle.split('-');
                  if (parts.length >= 2) artist = parts[1].trim();
                }

                results.push({
                  title: title || cand.song,
                  artist: artist || cand.artist,
                  url: response.url
                });
              }
            }
          } catch {}
        }
      }

      // 4. DuckDuckGo Search Fallback
      if (results.length < 3) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 3000);
          const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(`site:cifraclub.com.br ${query}`)}`;
          const response = await fetch(searchUrl, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
          });
          clearTimeout(timeoutId);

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
      }

      // 5. Ultimate Fallback: Direct slug URL option
      if (results.length === 0) {
        if (words.length >= 2) {
          const artistSlug = slugify(words[0]);
          const songSlug = slugify(words.slice(1).join(' '));
          results.push({
            title: query,
            artist: words[0],
            url: `https://www.cifraclub.com.br/${artistSlug}/${songSlug}/`
          });
        } else {
          const singleSlug = slugify(query);
          results.push({
            title: query,
            artist: 'CifraClub',
            url: `https://www.cifraclub.com.br/${singleSlug}/`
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
      const rawUrl = (req.query.url as string || '').trim();
      if (!rawUrl) {
        return res.status(400).json({ error: 'URL do CifraClub não fornecida' });
      }

      const targetUrl = normalizeCifraClubUrl(rawUrl);

      // Helper to fetch and parse
      async function tryFetchUrl(urlToFetch: string) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        const response = await fetch(urlToFetch, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            'Cache-Control': 'no-cache'
          }
        });
        clearTimeout(timeoutId);

        if (!response.ok) return null;

        const html = await response.text();
        const $ = cheerio.load(html);

        // Check if page has pre or cifra content
        let cifraContainer = $('pre.cifra_cnt');
        if (!cifraContainer.length) cifraContainer = $('pre');
        if (!cifraContainer.length) cifraContainer = $('.cifra');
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

      // First attempt with normalized URL
      let result = await tryFetchUrl(targetUrl);

      // Retry with common duo format if failed (e.g., chitaozinho-xororo -> chitaozinho-e-xororo)
      if (!result && targetUrl.includes('-')) {
        const altUrl = targetUrl.replace(/([a-z0-9]+)-([a-z0-9]+)\/([a-z0-9-]+)\/$/, '$1-e-$2/$3/');
        if (altUrl !== targetUrl) {
          result = await tryFetchUrl(altUrl);
        }
      }

      if (!result) {
        return res.status(404).json({ error: 'Cifra não encontrada no CifraClub. Verifique se o link está correto (ex: https://www.cifraclub.com.br/artista/musica/).' });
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
