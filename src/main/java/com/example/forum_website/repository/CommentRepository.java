package com.example.forum_website.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.stereotype.Repository;

import com.example.forum_website.model.Comment;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    @EntityGraph(attributePaths = {"user", "thread", "thread.topic"})
    List<Comment> findByThreadIdOrderByCreatedAtAsc(Long threadId);
}

