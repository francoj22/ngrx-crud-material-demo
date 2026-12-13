import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { BooksActions } from './books.actions';
import * as booksEffects from './books.effects';
import { Book } from './books.model';
import { BooksService } from './books.service';

describe('Books Functional Effects', () => {
  let actions$: Observable<Action>;
  let booksServiceSpy: jasmine.SpyObj<BooksService>;

  const sampleBooks: Book[] = [
    { id: '1', title: 'Dune', author: 'Frank Herbert', year: 1965 },
  ];

  beforeEach(() => {
    booksServiceSpy = jasmine.createSpyObj<BooksService>('BooksService', [
      'getAll',
      'create',
      'update',
      'delete',
    ]);

    TestBed.configureTestingModule({
      providers: [
        provideMockActions(() => actions$),
        { provide: BooksService, useValue: booksServiceSpy },
      ],
    });
  });

  it('loadBooks$ should dispatch loadBooksSuccess when BooksService.getAll succeeds', (done) => {
    booksServiceSpy.getAll.and.returnValue(of(sampleBooks));
    actions$ = of(BooksActions.loadBooks());

    TestBed.runInInjectionContext(() => {
      booksEffects.loadBooks$().subscribe((dispatchedAction) => {
        expect(dispatchedAction).toEqual(
          BooksActions.loadBooksSuccess({ books: sampleBooks })
        );
        expect(booksServiceSpy.getAll).toHaveBeenCalledTimes(1);
        done();
      });
    });
  });

  it('loadBooks$ should dispatch loadBooksFailure when BooksService.getAll errors', (done) => {
    booksServiceSpy.getAll.and.returnValue(
      throwError(() => new Error('Network failure'))
    );
    actions$ = of(BooksActions.loadBooks());

    TestBed.runInInjectionContext(() => {
      booksEffects.loadBooks$().subscribe((dispatchedAction) => {
        expect(dispatchedAction).toEqual(
          BooksActions.loadBooksFailure({ error: 'Network failure' })
        );
        done();
      });
    });
  });

  it('addBook$ should dispatch addBookSuccess with created book', (done) => {
    const payload = { title: 'Foundation', author: 'Isaac Asimov', year: 1951 };
    const created: Book = { id: '99', ...payload };
    booksServiceSpy.create.and.returnValue(of(created));
    actions$ = of(BooksActions.addBook({ book: payload }));

    TestBed.runInInjectionContext(() => {
      booksEffects.addBook$().subscribe((dispatchedAction) => {
        expect(dispatchedAction).toEqual(
          BooksActions.addBookSuccess({ book: created })
        );
        expect(booksServiceSpy.create).toHaveBeenCalledWith(payload);
        done();
      });
    });
  });

  it('updateBook$ should dispatch updateBookSuccess with updated book', (done) => {
    const updated: Book = { id: '1', title: 'Dune (Revised)', author: 'Frank Herbert', year: 1965 };
    booksServiceSpy.update.and.returnValue(of(updated));
    actions$ = of(BooksActions.updateBook({ book: updated }));

    TestBed.runInInjectionContext(() => {
      booksEffects.updateBook$().subscribe((dispatchedAction) => {
        expect(dispatchedAction).toEqual(
          BooksActions.updateBookSuccess({ book: updated })
        );
        expect(booksServiceSpy.update).toHaveBeenCalledWith(updated);
        done();
      });
    });
  });

  it('deleteBook$ should dispatch deleteBookSuccess with deleted id', (done) => {
    booksServiceSpy.delete.and.returnValue(of('1'));
    actions$ = of(BooksActions.deleteBook({ id: '1' }));

    TestBed.runInInjectionContext(() => {
      booksEffects.deleteBook$().subscribe((dispatchedAction) => {
        expect(dispatchedAction).toEqual(
          BooksActions.deleteBookSuccess({ id: '1' })
        );
        expect(booksServiceSpy.delete).toHaveBeenCalledWith('1');
        done();
      });
    });
  });
});
