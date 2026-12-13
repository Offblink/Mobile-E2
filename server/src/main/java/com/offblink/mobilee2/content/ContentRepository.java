package com.offblink.mobilee2.content;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ContentRepository extends JpaRepository<Content, Integer> {

    @Query("""
            select c from Content c
            where lower(c.title) like lower(concat('%', :q, '%'))
               or lower(c.body) like lower(concat('%', :q, '%'))
               or lower(c.tags) like lower(concat('%', :q, '%'))
            order by c.id
            """)
    List<Content> search(@Param("q") String q);
}
