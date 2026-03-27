export interface User {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  created_at: string;
}

export interface Article {
  id: number;
  title: string;
  content: string;
  cover: string | null;
  category_id: number | null;
  category_name: string | null;
  tags: string[];
  author_id: number;
  author_name: string;
  author_avatar: string | null;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
  errors?: string[];
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface ArticleListResponse {
  list: Article[];
  pagination: Pagination;
}
