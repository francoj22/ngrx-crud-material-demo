import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AppComponent } from './app.component';
import { BooksActions } from './books/books.actions';
import { Book } from './books/books.model';
import {
  booksFeature,
  initialBooksState,
  selectBooksState,
  selectError,
  selectFilteredAndSortedBooks,
  selectLoading,
  selectSearchQuery,
  selectSelectedBook,
  selectSelectedId,
  selectSortBy,
  selectSortDirection,
  selectTotal,
} from './books/books.reducer';

describe('AppComponent (NgRx MockStore integration)', () => {
  let store: MockStore;
  const mockBooks: Book[] = [
    { id: '1', title: 'Dune', author: 'Frank Herbert', year: 1965 },
    { id: '2', title: '1984', author: 'George Orwell', year: 1949 },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideNoopAnimations(),
        provideMockStore({
          initialState: { [booksFeature.name]: initialBooksState },
          selectors: [
            { selector: selectBooksState, value: initialBooksState },
            { selector: selectFilteredAndSortedBooks, value: mockBooks },
            { selector: selectTotal, value: 2 },
            { selector: selectSearchQuery, value: '' },
            { selector: selectSortBy, value: 'title' },
            { selector: selectSortDirection, value: 'asc' },
            { selector: selectLoading, value: false },
            { selector: selectSelectedId, value: null },
            { selector: selectSelectedBook, value: null },
            { selector: selectError, value: null },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
  });

  it('should dispatch loadBooks on ngOnInit', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(BooksActions.loadBooks());
  });

  it('should render visible books from selectFilteredAndSortedBooks', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const titles = Array.from(compiled.querySelectorAll('.book-title')).map((el) =>
      el.textContent?.trim()
    );
    expect(titles).toEqual(['Dune', '1984']);
  });

  it('should dispatch addBook when submitting a valid form with no selected book', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const dispatchSpy = spyOn(store, 'dispatch');

    const component = fixture.componentInstance;
    component.bookForm.setValue({
      title: 'Foundation',
      author: 'Isaac Asimov',
      year: 1951,
    });

    component.onSubmit();

    expect(dispatchSpy).toHaveBeenCalledWith(
      BooksActions.addBook({
        book: { title: 'Foundation', author: 'Isaac Asimov', year: 1951 },
      })
    );
  });

  it('should dispatch setSort with toggled direction when onToggleSortDirection is called', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const dispatchSpy = spyOn(store, 'dispatch');

    fixture.componentInstance.onToggleSortDirection();

    expect(dispatchSpy).toHaveBeenCalledWith(
      BooksActions.setSort({ sortBy: 'title', sortDirection: 'desc' })
    );
  });

  it('should dispatch deleteBook when onDeleteBook is called', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const dispatchSpy = spyOn(store, 'dispatch');

    fixture.componentInstance.onDeleteBook('1');

    expect(dispatchSpy).toHaveBeenCalledWith(BooksActions.deleteBook({ id: '1' }));
  });
});
