const express = require('express');
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const cacheService = require('../cache/cacheService');
const haversine = require('../utils/haversine');
const scoreCafe = require('../utils/scorer');

const router = express.Router();

// Stricter rate limit for Places API proxy routes (20 req/min per PRD)
const placesLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many cafe search requests, please slow down.' },
});

const PLACES_BASE = 'https://maps.googleapis.com/maps/api/place';

// Helper: build photo proxy URL (keeps API key server-side)
function buildPhotoProxyUrl(ref, maxWidth = 400) {
  if (!ref) return null;
  return `/api/cafes/photo?ref=${encodeURIComponent(ref)}&maxwidth=${maxWidth}`;
}

// Helper: enrich cafe data with distance, scores, and safe photo URL
function enrichCafe(place, userLat, userLng) {
  const lat = place.geometry?.location?.lat;
  const lng = place.geometry?.location?.lng;
  const distance = lat && lng ? haversine(userLat, userLng, lat, lng) : null;

  const cafeData = {
    rating: place.rating,
    userRatingsTotal: place.user_ratings_total,
    priceLevel: place.price_level,
    openNow: place.opening_hours?.open_now,
  };
  const scores = scoreCafe(cafeData);

  return {
    placeId: place.place_id,
    name: place.name,
    vicinity: place.vicinity || place.formatted_address,
    lat,
    lng,
    rating: place.rating,
    userRatingsTotal: place.user_ratings_total,
    priceLevel: place.price_level,
    openNow: place.opening_hours?.open_now,
    types: place.types,
    photo: place.photos?.[0]?.photo_reference
      ? buildPhotoProxyUrl(place.photos[0].photo_reference)
      : null,
    photoRef: place.photos?.[0]?.photo_reference || null,
    distance: distance ? parseFloat(distance.toFixed(2)) : null,
    scores,
  };
}

// GET /api/cafes/nearby
router.get('/nearby', placesLimiter, async (req, res) => {
  const { lat, lng, radius = 1500, keyword = '', useCase = '', pagetoken = '' } = req.query;

  if (!pagetoken && (!lat || !lng)) {
    return res.status(400).json({ error: 'lat and lng are required' });
  }

  const cacheKey = pagetoken ? `nearby_page_${pagetoken}` : cacheService.buildKey(lat, lng, radius, keyword || 'cafe');
  const cached = cacheService.get(cacheKey);
  if (cached) {
    console.log(`✅ Cache HIT: ${cacheKey}`);
    const enriched = cached.results.map(c => ({
      ...c,
      scores: scoreCafe({ rating: c.rating, userRatingsTotal: c.userRatingsTotal, priceLevel: c.priceLevel, openNow: c.openNow }),
    }));

    if (useCase) {
      const modeKey = useCase.toLowerCase();
      enriched.sort((a, b) => (b.scores?.[modeKey] || 0) - (a.scores?.[modeKey] || 0));
    }

    return res.json({ results: enriched, nextPageToken: cached.nextPageToken, cached: true, count: enriched.length });
  }

  console.log(`❌ Cache MISS: ${cacheKey}`);
  try {
    const params = {
      key: process.env.GOOGLE_PLACES_API_KEY,
    };
    if (pagetoken) {
      params.pagetoken = pagetoken;
    } else {
      params.location = `${lat},${lng}`;
      params.radius = radius;
      params.type = 'cafe';
      if (keyword) params.keyword = keyword;
    }

    const response = await axios.get(`${PLACES_BASE}/nearbysearch/json`, { params });

    if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
      return res.status(502).json({ error: `Places API error: ${response.data.status}` });
    }

    const rawResults = response.data.results || [];
    // User lat/lng might not be provided for next pages, default to 0 if pagetoken is used without lat/lng
    const userLat = lat ? parseFloat(lat) : 0;
    const userLng = lng ? parseFloat(lng) : 0;
    
    const enriched = rawResults.map(p => enrichCafe(p, userLat, userLng));
    const nextPageToken = response.data.next_page_token || null;
    
    cacheService.set(cacheKey, { results: enriched, nextPageToken });

    const sorted = [...enriched];
    if (useCase) {
      const modeKey = useCase.toLowerCase();
      sorted.sort((a, b) => (b.scores?.[modeKey] || 0) - (a.scores?.[modeKey] || 0));
    }

    return res.json({ results: sorted, nextPageToken, cached: false, count: sorted.length });
  } catch (err) {
    console.error('Places Nearby error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch nearby cafes' });
  }
});

// GET /api/cafes/search?query=...&lat=...&lng=...
router.get('/search', placesLimiter, async (req, res) => {
  const { query, q, lat = 0, lng = 0 } = req.query;
  const searchQuery = query || q;

  if (!searchQuery || searchQuery.trim().length < 2) {
    return res.status(400).json({ error: 'Query must be at least 2 characters' });
  }

  const cacheKey = cacheService.buildSearchKey(searchQuery, lat, lng);
  const cached = cacheService.get(cacheKey);
  if (cached) {
    console.log(`✅ Cache HIT: ${cacheKey}`);
    return res.json({ results: cached, cached: true, count: cached.length });
  }

  console.log(`❌ Cache MISS: ${cacheKey}`);
  try {
    const params = {
      query: `${searchQuery} cafe`,
      key: process.env.GOOGLE_PLACES_API_KEY,
    };
    if (lat && lng) {
      params.location = `${lat},${lng}`;
      params.radius = 5000;
    }

    const response = await axios.get(`${PLACES_BASE}/textsearch/json`, { params });

    if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
      return res.status(502).json({ error: `Places API error: ${response.data.status}` });
    }

    const results = (response.data.results || []).map(p =>
      enrichCafe(p, parseFloat(lat), parseFloat(lng))
    );
    cacheService.set(cacheKey, results, 180); // 3 min TTL for text searches

    return res.json({ results, cached: false, count: results.length });
  } catch (err) {
    console.error('Places Search error:', err.message);
    return res.status(500).json({ error: 'Failed to search cafes' });
  }
});

// GET /api/cafes/details/:placeId  (also supports legacy /detail/:placeId)
router.get(['/details/:placeId', '/detail/:placeId'], placesLimiter, async (req, res) => {
  const { placeId } = req.params;
  const { lat = 0, lng = 0 } = req.query;

  const cacheKey = `detail:${placeId}`;
  const cached = cacheService.get(cacheKey);
  if (cached) {
    console.log(`✅ Cache HIT: ${cacheKey}`);
    return res.json({ result: cached, cached: true });
  }

  console.log(`❌ Cache MISS: ${cacheKey}`);
  try {
    const response = await axios.get(`${PLACES_BASE}/details/json`, {
      params: {
        place_id: placeId,
        fields:
          'name,rating,user_ratings_total,formatted_address,formatted_phone_number,website,opening_hours,photos,price_level,types,geometry',
        key: process.env.GOOGLE_PLACES_API_KEY,
      },
    });

    if (response.data.status !== 'OK') {
      return res.status(502).json({ error: `Places API error: ${response.data.status}` });
    }

    const place = response.data.result;
    const lat2 = place.geometry?.location?.lat;
    const lng2 = place.geometry?.location?.lng;
    const distance =
      lat && lng ? haversine(parseFloat(lat), parseFloat(lng), lat2, lng2) : null;

    const result = {
      placeId,
      name: place.name,
      address: place.formatted_address,
      phone: place.formatted_phone_number,
      website: place.website,
      rating: place.rating,
      userRatingsTotal: place.user_ratings_total,
      priceLevel: place.price_level,
      types: place.types,
      lat: lat2,
      lng: lng2,
      distance: distance ? parseFloat(distance.toFixed(2)) : null,
      openNow: place.opening_hours?.open_now,
      weekdayText: place.opening_hours?.weekday_text || [],
      photos: (place.photos || []).slice(0, 5).map(p =>
        buildPhotoProxyUrl(p.photo_reference, 800)
      ),
      photoRefs: (place.photos || []).slice(0, 5).map(p => p.photo_reference),
      scores: scoreCafe({
        rating: place.rating,
        userRatingsTotal: place.user_ratings_total,
        priceLevel: place.price_level,
        openNow: place.opening_hours?.open_now,
      }),
    };

    cacheService.set(cacheKey, result, 600); // 10 min TTL for details
    return res.json({ result, cached: false });
  } catch (err) {
    console.error('Places Detail error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch cafe details' });
  }
});

// GET /api/cafes/photo?ref=PHOTO_REF&maxwidth=400
// Photo proxy — keeps Google API key server-side, browser never sees it
router.get('/photo', async (req, res) => {
  const { ref, maxwidth = 400 } = req.query;

  if (!ref) {
    return res.status(400).json({ error: 'Photo reference (ref) is required' });
  }

  try {
    const response = await axios.get(`${PLACES_BASE}/photo`, {
      params: {
        photoreference: ref,
        maxwidth,
        key: process.env.GOOGLE_PLACES_API_KEY,
      },
      responseType: 'stream',
    });

    // Cache the photo in the browser for 24 hours
    res.set('Cache-Control', 'public, max-age=86400');
    res.set('Content-Type', response.headers['content-type'] || 'image/jpeg');
    response.data.pipe(res);
  } catch (err) {
    console.error('Photo proxy error:', err.message);
    return res.status(502).json({ error: 'Failed to fetch photo' });
  }
});

// GET /api/cafes/cache-stats
router.get('/cache-stats', (req, res) => {
  const stats = cacheService.stats();
  return res.json(stats);
});

module.exports = router;
