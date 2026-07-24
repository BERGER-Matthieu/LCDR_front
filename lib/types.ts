export interface User {
  id: string;
  name: string;
  description?: string;
  email?: string;
}

export interface Community {
  _id: string;
  name: string;
  description?: string;
  creatorId?: string;
}

export interface Book {
  _id: string;
  name: string;
  description?: string;
  authorId?: string;
  communityId?: string;
}

export interface Post {
  _id: string;
  bookId?: string;
  content?: string;
}

export interface Comment {
  _id: string;
  authorId?: string;
  postId?: string;
  content?: string;
}

export interface ApiError {
  code: number;
  message: string;
}
