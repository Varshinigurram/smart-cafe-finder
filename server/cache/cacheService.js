const NodeCache = require('node-cache');

// TTL = 5 minutes, check period = 2 minutes, max keys = 100
const cache = new NodeCache({ stdTTL: 300, checkperiod: 120, maxKeys: 100 });

let hits = 0;
let misses = 0;

const cacheService = {
  get(key) {
    const value = cache.get(key);
    if (value !== undefined) {
      hits++;
      return value;
    }
    misses++;
    return null;
  },

  set(key, value, ttl) {
    return cache.set(key, value, ttl || 300);
  },

  del(key) {
    return cache.del(key);
  },

  flush() {
    hits = 0;
    misses = 0;
    return cache.flushAll();
  },

  stats() {
    const nodeStats = cache.getStats();
    return {
      keys: nodeStats.keys,
      hits,
      misses,
      hitRatio: hits + misses > 0 ? ((hits / (hits + misses)) * 100).toFixed(1) + '%' : '0%',
      ksize: nodeStats.ksize,
      vsize: nodeStats.vsize,
    };
  },

  // Bucket key: round lat/lng to 3 decimal places (~111m precision)
  buildKey(lat, lng, radius, type = 'cafe') {
    const rLat = parseFloat(lat).toFixed(3);
    const rLng = parseFloat(lng).toFixed(3);
    return `places:${rLat}:${rLng}:${radius}:${type}`;
  },

  buildSearchKey(query, lat, lng) {
    const rLat = parseFloat(lat).toFixed(3);
    const rLng = parseFloat(lng).toFixed(3);
    return `search:${query.toLowerCase().trim()}:${rLat}:${rLng}`;
  },
};

module.exports = cacheService;
