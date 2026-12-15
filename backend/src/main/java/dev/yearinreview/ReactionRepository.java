package dev.yearinreview;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Plain SQL (JDBC) so the counter update is one atomic upsert. */
@Repository
public class ReactionRepository {
    private final JdbcTemplate jdbc;

    public ReactionRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Dtos.ReactionCount> findAll() {
        return jdbc.query(
            "SELECT moment, emoji, n FROM reactions ORDER BY moment, emoji",
            (rs, i) -> new Dtos.ReactionCount(rs.getInt("moment"), rs.getString("emoji"), rs.getInt("n")));
    }

    /** Adds delta (+1 or -1) to a counter, creating the row if needed. Never goes below 0. */
    public void bump(int moment, String emoji, int delta) {
        jdbc.update(
            "INSERT INTO reactions (moment, emoji, n) VALUES (?, ?, GREATEST(?, 0)) "
          + "ON CONFLICT (moment, emoji) DO UPDATE SET n = GREATEST(reactions.n + ?, 0)",
            moment, emoji, delta, delta);
    }
}
