import { BooksActions } from './books.actions';
import { Book } from './books.model';
import {
  booksFeature,
  BooksState,
  initialBooksState,
  selectAll,
  selectFilteredAndSortedBooks,
  selectFilteredBooks,
  selectSelectedBook,
  selectTotal,
} from './books.reducer';

describe('booksFeature Reducer & Selectors', () => {
  const mockBooks: Book[] = [
    { id: '1', title: 'Dune', author: 'Frank Herbert', year: 1965 },
    { id: '2', title: '1984', author: 'George Orwell', year: 1949 },
    { id: '3', title: 'Neuromancer', author: 'William Gibson', year: 1984 },
  ];

  describe('Reducer transitions', () => {
    it('should return initial state on unknown action', () => {
      const state = booksFeature.reducer(undefined, { type: 'Unknown' });
      expect(state).toEqual(initialBooksState);
    });

    it('should set loading to true on loadBooks', () => {
      const state = booksFeature.reducer(initialBooksState, BooksActions.loadBooks());
      expect(state.loading).toBeTrue();
      expect(state.error).toBeNull();
    });

    it('should populate entities and reset loading on loadBooksSuccess', () => {
      const loadingState: BooksState = { ...initialBooksState, loading: true };
      const state = booksFeature.reducer(
        loadingState,
        BooksActions.loadBooksSuccess({ books: mockBooks })
      );

      expect(state.loading).toBeFalse();
      expect(state.ids).toEqual(['1', '2', '3']);
      expect(state.entities['1']).toEqual(mockBooks[0]);
    });

    it('should add a book and select its id on addBookSuccess', () => {
      const newBook: Book = { id: '4', title: 'Foundation', author: 'Isaac Asimov', year: 1951 };
      const state = booksFeature.reducer(
        initialBooksState,
        BooksActions.addBookSuccess({ book: newBook })
      );

      expect(state.ids).toContain('4');
      expect(state.entities['4']).toEqual(newBook);
      expect(state.selectedId).toBe('4');
      expect(state.loading).toBeFalse();
    });

    it('should update an existing book on updateBookSuccess', () => {
      const populated = booksFeature.reducer(
        initialBooksState,
        BooksActions.loadBooksSuccess({ books: mockBooks })
      );
      const updated: Book = { id: '1', title: 'Dune Messiah', author: 'Frank Herbert', year: 1969 };

      const state = booksFeature.reducer(
        populated,
        BooksActions.updateBookSuccess({ book: updated })
      );

      expect(state.entities['1']?.title).toBe('Dune Messiah');
      expect(state.entities['1']?.year).toBe(1969);
    });

    it('should remove a book and clear selectedId if deleted book was selected', () => {
      let state = booksFeature.reducer(
        initialBooksState,
        BooksActions.loadBooksSuccess({ books: mockBooks })
      );
      state = booksFeature.reducer(state, BooksActions.selectBook({ id: '2' }));
      expect(state.selectedId).toBe('2');

      state = booksFeature.reducer(state, BooksActions.deleteBookSuccess({ id: '2' }));
      expect(state.entities['2']).toBeUndefined();
      expect(state.selectedId).toBeNull();
    });

    it('should update searchQuery on setSearchQuery', () => {
      const state = booksFeature.reducer(
        initialBooksState,
        BooksActions.setSearchQuery({ query: 'herbert' })
      );
      expect(state.searchQuery).toBe('herbert');
    });

    it('should update sortBy and sortDirection on setSort', () => {
      const state = booksFeature.reducer(
        initialBooksState,
        BooksActions.setSort({ sortBy: 'year', sortDirection: 'desc' })
      );
      expect(state.sortBy).toBe('year');
      expect(state.sortDirection).toBe('desc');
    });
  });

  describe('Selectors (projector unit tests)', () => {
    it('should select all books and total count from entity state', () => {
      const state = booksFeature.reducer(
        initialBooksState,
        BooksActions.loadBooksSuccess({ books: mockBooks })
      );

      expect(selectAll.projector(state)).toEqual(mockBooks);
      expect(selectTotal.projector(state)).toBe(3);
    });

    it('should resolve selectSelectedBook from entities and selectedId', () => {
      const state = booksFeature.reducer(
        initialBooksState,
        BooksActions.loadBooksSuccess({ books: mockBooks })
      );

      const selected = selectSelectedBook.projector(state.entities, '3');
      expect(selected).toEqual(mockBooks[2]);

      const noneSelected = selectSelectedBook.projector(state.entities, null);
      expect(noneSelected).toBeNull();
    });

    it('should filter books case-insensitively by title, author, or year', () => {
      const byAuthor = selectFilteredBooks.projector(mockBooks, 'orwell');
      expect(byAuthor.length).toBe(1);
      expect(byAuthor[0].title).toBe('1984');

      const byYear = selectFilteredBooks.projector(mockBooks, '1984');
      expect(byYear.length).toBe(2); // matches title '1984' AND year 1984
    });

    it('should sort filtered books by year ascending and descending', () => {
      const ascByYear = selectFilteredAndSortedBooks.projector(mockBooks, 'year', 'asc');
      expect(ascByYear.map((b) => b.year)).toEqual([1949, 1965, 1984]);

      const descByYear = selectFilteredAndSortedBooks.projector(mockBooks, 'year', 'desc');
      expect(descByYear.map((b) => b.year)).toEqual([1984, 1965, 1949]);
    });

    it('should sort filtered books by title descending', () => {
      const descByTitle = selectFilteredAndSortedBooks.projector(mockBooks, 'title', 'desc');
      expect(descByTitle.map((b) => b.title)).toEqual(['Neuromancer', 'Dune', '1984']);
    });
  });
});
