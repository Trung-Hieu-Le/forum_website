package com.example.forum_website.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.forum_website.dto.CreateCommentDto;
import com.example.forum_website.exception.ResourceNotFoundException;
import com.example.forum_website.model.Comment;
import com.example.forum_website.model.Thread;
import com.example.forum_website.model.User;
import com.example.forum_website.repository.CommentRepository;
import com.example.forum_website.repository.ThreadRepository;
import com.example.forum_website.service.CommentService;
import com.example.forum_website.service.UserService;

@Service
public class CommentServiceImpl implements CommentService {
    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private ThreadRepository threadRepository;

    @Autowired
    private UserService userService;

    @Override
    public Comment createComment(CreateCommentDto createCommentDto) {
        User currentUser = userService.getCurrentUser();
        Thread thread = threadRepository.findById(createCommentDto.getThreadId())
                .orElseThrow(() -> new ResourceNotFoundException("Thread not found"));

        Comment comment = new Comment();
        comment.setContent(createCommentDto.getContent());
        comment.setThread(thread);
        comment.setUser(currentUser);
        comment.setCreatedAt(LocalDateTime.now());
        comment.setUpdatedAt(LocalDateTime.now());

        return commentRepository.save(comment);
    }

    @Override
    public List<Comment> getCommentsByThreadId(Long threadId) {
        return commentRepository.findByThreadIdOrderByCreatedAtAsc(threadId);
    }
}

