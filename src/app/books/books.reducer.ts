import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { BooksActions } from './books.actions';
import { Book, SortDirection, SortField } from './books.model';

export interface BooksState extends EntityState<Book> {
  loading: boolean;
  selectedId: string | null;
  searchQuery: string;
  sortBy: SortField;
  sortDirection: SortDirection;
  error: string | null;
}

export const booksAdapter: EntityAdapter<Book> = createEntityAdapter<Book>({
  selectId: (book) => book.id,
});

export const initialBooksState: BooksState = booksAdapter.getInitialState({
  loading: false,
  selectedId: null,
  searchQuery: '',
  sortBy: 'title',
  sortDirection: 'asc',
  error: null,
});

export const booksFeature = createFeature({
  name: 'books',
  reducer: createReducer(
    initialBooksState,

    // READ
    on(BooksActions.loadBooks, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(BooksActions.loadBooksSuccess, (state, { books }) =>
      booksAdapter.setAll(books, { ...state, loading: false })
    ),
    on(BooksActions.loadBooksFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    // CREATE
    on(BooksActions.addBook, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(BooksActions.addBookSuccess, (state, { book }) =>
      booksAdapter.addOne(book, {
        ...state,
        loading: false,
        selectedId: book.id,
      })
    ),
    on(BooksActions.addBookFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    // UPDATE
    on(BooksActions.updateBook, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(BooksActions.updateBookSuccess, (state, { book }) =>
      booksAdapter.updateOne(
        { id: book.id, changes: book },
        { ...state, loading: false }
      )
    ),
    on(BooksActions.updateBookFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    // DELETE
    on(BooksActions.deleteBook, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(BooksActions.deleteBookSuccess, (state, { id }) =>
      booksAdapter.removeOne(id, {
        ...state,
        loading: false,
        selectedId: state.selectedId === id ? null : state.selectedId,
      })
    ),
    on(BooksActions.deleteBookFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    // SELECTION, SEARCH & SORTING
    on(BooksActions.selectBook, (state, { id }) => ({
      ...state,
      selectedId: id,
    })),
    on(BooksActions.setSearchQuery, (state, { query }) => ({
      ...state,
      searchQuery: query,
    })),
    on(BooksActions.setSort, (state, { sortBy, sortDirection }) => ({
      ...state,
      sortBy,
      sortDirection,
    }))
  ),
  extraSelectors: ({
    selectBooksState,
    selectEntities,
    selectSelectedId,
    selectSearchQuery,
    selectSortBy,
    selectSortDirection,
  }) => {
    const adapterSelectors = booksAdapter.getSelectors(selectBooksState);

    const selectFilteredBooks = createSelector(
      adapterSelectors.selectAll,
      selectSearchQuery,
      (books, query) => {
        const normalized = query.trim().toLowerCase();
        if (!normalized) {
          return books;
        }
        return books.filter(
          (b) =>
            b.title.toLowerCase().includes(normalized) ||
            b.author.toLowerCase().includes(normalized) ||
            b.year.toString().includes(normalized)
        );
      }
    );

    const selectFilteredAndSortedBooks = createSelector(
      selectFilteredBooks,
      selectSortBy,
      selectSortDirection,
      (books, sortBy, sortDirection) => {
        const factor = sortDirection === 'asc' ? 1 : -1;
        return [...books].sort((a, b) => {
          if (sortBy === 'year') {
            return (a.year - b.year) * factor;
          }
          return a[sortBy].localeCompare(b[sortBy]) * factor;
        });
      }
    );

    return {
      ...adapterSelectors,
      selectSelectedBook: createSelector(
        selectEntities,
        selectSelectedId,
        (entities, selectedId) => (selectedId ? entities[selectedId] ?? null : null)
      ),
      selectFilteredBooks,
      selectFilteredAndSortedBooks,
    };
  },
});

export const {
  name,
  reducer,
  selectBooksState,
  selectLoading,
  selectSelectedId,
  selectSearchQuery,
  selectSortBy,
  selectSortDirection,
  selectError,
  selectAll,
  selectEntities,
  selectIds,
  selectTotal,
  selectSelectedBook,
  selectFilteredBooks,
  selectFilteredAndSortedBooks,
} = booksFeature;
