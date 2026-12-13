import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, concatMap, exhaustMap, map, mergeMap, of } from 'rxjs';
import { BooksActions } from './books.actions';
import { BooksService } from './books.service';

export const loadBooks$ = createEffect(
  (actions$ = inject(Actions), booksService = inject(BooksService)) =>
    actions$.pipe(
      ofType(BooksActions.loadBooks),
      exhaustMap(() =>
        booksService.getAll().pipe(
          map((books) => BooksActions.loadBooksSuccess({ books })),
          catchError((err: Error) =>
            of(BooksActions.loadBooksFailure({ error: err.message }))
          )
        )
      )
    ),
  { functional: true }
);

export const addBook$ = createEffect(
  (actions$ = inject(Actions), booksService = inject(BooksService)) =>
    actions$.pipe(
      ofType(BooksActions.addBook),
      concatMap(({ book }) =>
        booksService.create(book).pipe(
          map((createdBook) => BooksActions.addBookSuccess({ book: createdBook })),
          catchError((err: Error) =>
            of(BooksActions.addBookFailure({ error: err.message }))
          )
        )
      )
    ),
  { functional: true }
);

export const updateBook$ = createEffect(
  (actions$ = inject(Actions), booksService = inject(BooksService)) =>
    actions$.pipe(
      ofType(BooksActions.updateBook),
      concatMap(({ book }) =>
        booksService.update(book).pipe(
          map((updatedBook) => BooksActions.updateBookSuccess({ book: updatedBook })),
          catchError((err: Error) =>
            of(BooksActions.updateBookFailure({ error: err.message }))
          )
        )
      )
    ),
  { functional: true }
);

export const deleteBook$ = createEffect(
  (actions$ = inject(Actions), booksService = inject(BooksService)) =>
    actions$.pipe(
      ofType(BooksActions.deleteBook),
      mergeMap(({ id }) =>
        booksService.delete(id).pipe(
          map((deletedId) => BooksActions.deleteBookSuccess({ id: deletedId })),
          catchError((err: Error) =>
            of(BooksActions.deleteBookFailure({ error: err.message }))
          )
        )
      )
    ),
  { functional: true }
);
