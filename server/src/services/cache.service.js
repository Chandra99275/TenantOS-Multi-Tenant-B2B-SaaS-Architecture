const cache = new Map();

const DEFAULT_TTL = 5 * 60 * 1000;
const MAX_CACHE_ITEMS = 1000;

const isExpired = (entry) => {
  return entry.expiresAt !== null && entry.expiresAt <= Date.now();
};

const removeExpiredEntries = () => {
  for (const [key, entry] of cache.entries()) {
    if (isExpired(entry)) {
      cache.delete(key);
    }
  }
};

const makeKey = (key) => {
  if (typeof key !== "string" || !key.trim()) {
    throw new Error("A valid cache key is required.");
  }

  return key.trim();
};

export const cacheGet = (key) => {
  const normalizedKey = makeKey(key);
  const entry = cache.get(normalizedKey);

  if (!entry) {
    return null;
  }

  if (isExpired(entry)) {
    cache.delete(normalizedKey);
    return null;
  }

  entry.lastAccessed = Date.now();

  return entry.value;
};

export const cacheSet = (key, value, ttl = DEFAULT_TTL) => {
  const normalizedKey = makeKey(key);

  if (!Number.isFinite(ttl) || ttl < 0) {
    throw new Error("Cache TTL must be a non-negative number.");
  }

  if (!cache.has(normalizedKey)) {
    removeExpiredEntries();
  }

  if (!cache.has(normalizedKey) && cache.size >= MAX_CACHE_ITEMS) {
    let oldestKey = null;
    let oldestAccess = Infinity;

    for (const [existingKey, entry] of cache.entries()) {
      if (entry.lastAccessed < oldestAccess) {
        oldestAccess = entry.lastAccessed;
        oldestKey = existingKey;
      }
    }

    if (oldestKey) {
      cache.delete(oldestKey);
    }
  }

  cache.set(normalizedKey, {
    value,
    expiresAt: ttl === 0 ? null : Date.now() + ttl,
    lastAccessed: Date.now(),
  });

  return value;
};

export const cacheDelete = (key) => {
  return cache.delete(makeKey(key));
};

export const cacheClear = () => {
  cache.clear();
};

export const cacheHas = (key) => {
  const normalizedKey = makeKey(key);
  const entry = cache.get(normalizedKey);

  if (!entry) return false;

  if (isExpired(entry)) {
    cache.delete(normalizedKey);
    return false;
  }

  return true;
};

export const cacheGetOrSet = async (
  key,
  factory,
  ttl = DEFAULT_TTL
) => {
  const normalizedKey = makeKey(key);

  const cachedValue = cacheGet(normalizedKey);

  if (cachedValue !== null) {
    return cachedValue;
  }

  if (typeof factory !== "function") {
    throw new Error("Cache factory must be a function.");
  }

  const value = await factory();

  cacheSet(normalizedKey, value, ttl);

  return value;
};

export const cacheStats = () => {
  removeExpiredEntries();

  return {
    size: cache.size,
    maxItems: MAX_CACHE_ITEMS,
  };
};

export default {
  get: cacheGet,
  set: cacheSet,
  delete: cacheDelete,
  clear: cacheClear,
  has: cacheHas,
  getOrSet: cacheGetOrSet,
  stats: cacheStats,
};