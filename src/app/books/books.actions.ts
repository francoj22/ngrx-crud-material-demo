import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Book, SortDirection, SortField } from './books.model';

export const BooksActions = createActionGroup({
  source: 'Books',
  events: {
    // READ
    'Load Books': emptyProps(),
    'Load Books Success': props<{ books: Book[] }>(),
    'Load Books Failure': props<{ error: string }>(),

    // CREATE
    'Add Book': props<{ book: Omit<Book, 'id'> }>(),
    'Add Book Success': props<{ book: Book }>(),
    'Add Book Failure': props<{ error: string }>(),

    // UPDATE
    'Update Book': props<{ book: Book }>(),
    'Update Book Success': props<{ book: Book }>(),
    'Update Book Failure': props<{ error: string }>(),

    // DELETE
    'Delete Book': props<{ id: string }>(),
    'Delete Book Success': props<{ id: string }>(),
    'Delete Book Failure': props<{ error: string }>(),

    // UI SELECTION, SEARCH & SORTING
    'Select Book': props<{ id: string | null }>(),
    'Set Search Query': props<{ query: string }>(),
    'Set Sort': props<{ sortBy: SortField; sortDirection: SortDirection }>(),
  },
});
