import { z } from "zod";

export const createCommentSchema = z.object({
  body: z.object({
    text: z
      .string()
      .trim()
      .min(1, "Comment is required")
      .max(500, "Comment cannot exceed 500 characters"),

    parentComment: z.string().optional().nullable(),
  }),

  params: z.object({
    postId: z.string().min(1, "Post ID is required"),
  }),
});

export const updateCommentSchema = z.object({
  body: z.object({
    text: z
      .string()
      .trim()
      .min(1, "Comment is required")
      .max(500, "Comment cannot exceed 500 characters"),
  }),

  params: z.object({
    commentId: z.string().min(1, "Comment ID is required"),
  }),
});

export const deleteCommentSchema = z.object({
  params: z.object({
    commentId: z.string().min(1, "Comment ID is required"),
  }),
});

export const getPostCommentsSchema = z.object({
  params: z.object({
    postId: z.string().min(1, "Post ID is required"),
  }),

  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});