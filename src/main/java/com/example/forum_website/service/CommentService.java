package com.example.forum_website.service;

import java.util.List;

import com.example.forum_website.dto.CreateCommentDto;
import com.example.forum_website.model.Comment;

public interface CommentService {
    Comment createComment(CreateCommentDto createCommentDto);
    List<Comment> getCommentsByThreadId(Long threadId);
}

