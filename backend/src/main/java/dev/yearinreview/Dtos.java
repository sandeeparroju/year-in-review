package dev.yearinreview;

import jakarta.validation.constraints.*;
import java.time.Instant;

/** Request and response shapes for the REST API. */
public final class Dtos {
    private Dtos() {}

    public record MemoryRequest(
        @Size(max = 30) String name,
        @NotBlank @Size(max = 160) String body) {}

    public record MemoryResponse(Long id, String name, String body, Instant createdAt) {
        public static MemoryResponse from(Memory m) {
            return new MemoryResponse(m.getId(), m.getName(), m.getBody(), m.getCreatedAt());
        }
    }

    public record ReactionRequest(
        @Min(0) @Max(30) int moment,
        @NotBlank @Size(max = 8) String emoji,
        @Min(-1) @Max(1) int delta) {}

    public record ReactionCount(int moment, String emoji, int n) {}
}
