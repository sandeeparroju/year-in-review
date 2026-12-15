package dev.yearinreview;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final MemoryRepository memoryRepo;
    private final ReactionRepository reactionRepo;
    private final RateLimiter memoryLimiter;
    private final RateLimiter reactionLimiter;
    private final String adminToken;

    public ApiController(MemoryRepository memoryRepo,
                         ReactionRepository reactionRepo,
                         @Qualifier("memoryLimiter") RateLimiter memoryLimiter,
                         @Qualifier("reactionLimiter") RateLimiter reactionLimiter,
                         @Value("${app.admin-token:}") String adminToken) {
        this.memoryRepo = memoryRepo;
        this.reactionRepo = reactionRepo;
        this.memoryLimiter = memoryLimiter;
        this.reactionLimiter = reactionLimiter;
        this.adminToken = adminToken;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @GetMapping("/memories")
    public List<Dtos.MemoryResponse> memories() {
        return memoryRepo.findTop40ByOrderByCreatedAtDesc().stream().map(Dtos.MemoryResponse::from).toList();
    }

    @PostMapping("/memories")
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.MemoryResponse addMemory(@Valid @RequestBody Dtos.MemoryRequest req, HttpServletRequest http) {
        if (!memoryLimiter.tryAcquire(clientIp(http))) throw tooMany();
        String name = req.name() == null ? "" : req.name().strip();
        String body = req.body().strip();
        if (body.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Memory can't be empty");
        return Dtos.MemoryResponse.from(memoryRepo.save(new Memory(name, body)));
    }

    /** Moderation: requires the X-Admin-Token header to match ADMIN_TOKEN. Disabled if ADMIN_TOKEN is unset. */
    @DeleteMapping("/memories/{id}")
    public ResponseEntity<Void> deleteMemory(@PathVariable long id,
            @RequestHeader(value = "X-Admin-Token", required = false) String token) {
        boolean ok = !adminToken.isBlank() && token != null && MessageDigest.isEqual(
            adminToken.getBytes(StandardCharsets.UTF_8), token.getBytes(StandardCharsets.UTF_8));
        if (!ok) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        if (!memoryRepo.existsById(id)) return ResponseEntity.notFound().build();
        memoryRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reactions")
    public List<Dtos.ReactionCount> reactions() {
        return reactionRepo.findAll();
    }

    @PostMapping("/reactions")
    public ResponseEntity<Void> react(@Valid @RequestBody Dtos.ReactionRequest req, HttpServletRequest http) {
        if (req.delta() != 1 && req.delta() != -1)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "delta must be 1 or -1");
        if (!reactionLimiter.tryAcquire(clientIp(http))) throw tooMany();
        reactionRepo.bump(req.moment(), req.emoji(), req.delta());
        return ResponseEntity.noContent().build();
    }

    private static ResponseStatusException tooMany() {
        return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many requests. Please slow down.");
    }

    /** Behind Render's proxy the last X-Forwarded-For entry is the one the proxy added itself. */
    private static String clientIp(HttpServletRequest http) {
        String xff = http.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            String[] parts = xff.split(",");
            return parts[parts.length - 1].strip();
        }
        return http.getRemoteAddr();
    }
}
