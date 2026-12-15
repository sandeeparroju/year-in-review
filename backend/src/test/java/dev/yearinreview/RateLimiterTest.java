package dev.yearinreview;

import static org.junit.jupiter.api.Assertions.*;

import java.time.Duration;
import org.junit.jupiter.api.Test;

class RateLimiterTest {
    private static final long SEC = 1_000_000_000L;

    @Test
    void blocksAfterMaxInsideWindow() {
        RateLimiter l = new RateLimiter(3, Duration.ofSeconds(60));
        assertTrue(l.tryAcquire("a", 0));
        assertTrue(l.tryAcquire("a", 1 * SEC));
        assertTrue(l.tryAcquire("a", 2 * SEC));
        assertFalse(l.tryAcquire("a", 3 * SEC));
    }

    @Test
    void keysAreIndependent() {
        RateLimiter l = new RateLimiter(1, Duration.ofSeconds(60));
        assertTrue(l.tryAcquire("a", 0));
        assertTrue(l.tryAcquire("b", 0));
        assertFalse(l.tryAcquire("a", SEC));
    }

    @Test
    void allowsAgainAfterWindow() {
        RateLimiter l = new RateLimiter(1, Duration.ofSeconds(60));
        assertTrue(l.tryAcquire("a", 0));
        assertFalse(l.tryAcquire("a", 59 * SEC));
        assertTrue(l.tryAcquire("a", 61 * SEC));
    }
}
