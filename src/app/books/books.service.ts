import { Injectable } from '@angular/core';
import { delay, Observable, of, throwError } from 'rxjs';
import { Book } from './books.model';

@Injectable({ providedIn: 'root' })
export class BooksService {
  private db: Book[] = [
    { id: '1', title: 'Dune', author: 'Frank Herbert', year: 1965 },
    { id: '2', title: '1984', author: 'George Orwell', year: 1949 },
    { id: '3', title: 'Neuromancer', author: 'William Gibson', year: 1984 },
    { id: '4', title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', year: 1969 },
  ];

  getAll(): Observable<Book[]> {
    return of([...this.db]).pipe(delay(500));
  }

  create(newBook: Omit<Book, 'id'>): Observable<Book> {
    const created: Book = {
      ...newBook,
      id: Date.now().toString(),
    };
    this.db = [...this.db, created];
    return of(created).pipe(delay(400));
  }

  update(updatedBook: Book): Observable<Book> {
    const index = this.db.findIndex((b) => b.id === updatedBook.id);
    if (index === -1) {
      return throwError(() => new Error('Book not found'));
    }
    this.db = this.db.map((b) => (b.id === updatedBook.id ? updatedBook : b));
    return of(updatedBook).pipe(delay(400));
  }

  delete(id: string): Observable<string> {
    this.db = this.db.filter((b) => b.id !== id);
    return of(id).pipe(delay(400));
  }
}
