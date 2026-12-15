package dev.yearinreview;

import jakarta.persistence.*;
import java.time.Instant;

/** A short memory a visitor pins to the wall. */
@Entity
@Table(name = "memories")
public class Memory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 30)
    private String name = "";

    @Column(nullable = false, length = 160)
    private String body;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Memory() {}

    public Memory(String name, String body) {
        this.name = name;
        this.body = body;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getBody() { return body; }
    public Instant getCreatedAt() { return createdAt; }
}
