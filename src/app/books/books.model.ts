export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
}

export type SortField = 'title' | 'author' | 'year';
export type SortDirection = 'asc' | 'desc';
