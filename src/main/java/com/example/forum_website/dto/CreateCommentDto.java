package com.example.forum_website.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateCommentDto {
    @NotBlank(message = "{comment.content.notBlank}")
    private String content;

    @NotNull(message = "{comment.threadId.notNull}")
    private Long threadId;
}

