package dev.yearinreview;

import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Small in-memory sliding-window limiter: at most {@code max} hits per key per window. */
public class RateLimiter {
    private final int max;
    private final long windowNanos;
    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    public RateLimiter(int max, Duration window) {
        this.max = max;
        this.windowNanos = window.toNanos();
    }

    public boolean tryAcquire(String key) {
        return tryAcquire(key, System.nanoTime());
    }

    // Package-private so tests can control the clock.
    boolean tryAcquire(String key, long now) {
        if (hits.size() > 10_000) evict(now);
        Deque<Long> q = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (q) {
            while (!q.isEmpty() && now - q.peekFirst() >= windowNanos) q.pollFirst();
            if (q.size() >= max) return false;
            q.addLast(now);
            return true;
        }
    }

    private void evict(long now) {
        hits.entrySet().removeIf(e -> {
            synchronized (e.getValue()) {
                Long last = e.getValue().peekLast();
                return last == null || now - last >= windowNanos;
            }
        });
    }
}
