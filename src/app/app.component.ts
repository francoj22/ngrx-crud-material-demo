import { JsonPipe } from '@angular/common';
import { Component, effect, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Store } from '@ngrx/store';
import { BooksActions } from './books/books.actions';
import { Book, SortDirection, SortField } from './books/books.model';
import {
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

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    JsonPipe,
    ReactiveFormsModule,
    MatToolbarModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatListModule,
    MatProgressBarModule,
    MatDividerModule,
  ],
  templateUrl: './app.component.html',
  styles: [`
    .blue-toolbar {
      background-color: #082d6b;
      color: #ffffff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    .spacer {
      flex: 1 1 auto;
    }
    .badge {
      background: rgba(255, 255, 255, 0.16);
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.875rem;
      margin-right: 12px;
    }
    .toolbar-btn {
      color: #ffffff !important;
      border-color: rgba(255, 255, 255, 0.6) !important;
    }
    .page-wrapper {
      max-width: 1120px;
      margin: 2rem auto;
      padding: 0 1rem 3rem;
    }
    .crud-grid {
      display: grid;
      grid-template-columns: 1fr 1.45fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }
    @media (max-width: 860px) {
      .crud-grid {
        grid-template-columns: 1fr;
      }
    }
    .surface-card {
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 10px 28px rgba(4, 21, 51, 0.45);
    }
    .form-content, .catalog-content {
      padding-top: 1rem;
    }
    .full-width {
      width: 100%;
      margin-bottom: 0.25rem;
    }
    .controls-row {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }
    .sort-row {
      margin-top: -0.25rem;
    }
    .search-field {
      flex: 1;
    }
    .sort-field {
      min-width: 170px;
    }
    .dir-btn {
      height: 56px;
      margin-bottom: 22px;
    }
    .form-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 0.5rem;
    }
    .book-list {
      margin-top: 0.25rem;
    }
    .book-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.85rem 0.75rem;
      border-radius: 8px;
      transition: background-color 0.15s ease;
    }
    .book-row:hover {
      background-color: #f0f7ff;
    }
    .active-row {
      background-color: #e3f2fd;
      border-left: 4px solid #0d47a1;
    }
    .book-info {
      cursor: pointer;
      flex: 1;
    }
    .book-title {
      font-weight: 600;
      font-size: 1rem;
      color: #0d47a1;
    }
    .book-meta {
      font-size: 0.85rem;
      color: #546e7a;
      margin-top: 2px;
    }
    .row-actions {
      display: flex;
      gap: 0.5rem;
    }
    .empty-msg {
      color: #64748b;
      padding: 1rem 0;
    }
    .error-card {
      background-color: #ffebee;
      color: #b71c1c;
      margin-bottom: 1rem;
    }
    pre {
      background: #06142e;
      color: #90caf9;
      padding: 1rem;
      border-radius: 8px;
      overflow-x: auto;
      font-size: 0.85rem;
      margin: 0.5rem 0 0;
    }
  `],
})
export class AppComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);

  // Signals from createFeature + @ngrx/entity
  readonly booksState = this.store.selectSignal(selectBooksState);
  readonly visibleBooks = this.store.selectSignal(selectFilteredAndSortedBooks);
  readonly totalBooks = this.store.selectSignal(selectTotal);
  readonly searchQuery = this.store.selectSignal(selectSearchQuery);
  readonly sortBy = this.store.selectSignal(selectSortBy);
  readonly sortDirection = this.store.selectSignal(selectSortDirection);
  readonly loading = this.store.selectSignal(selectLoading);
  readonly selectedId = this.store.selectSignal(selectSelectedId);
  readonly selectedBook = this.store.selectSignal(selectSelectedBook);
  readonly error = this.store.selectSignal(selectError);

  readonly bookForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    author: ['', [Validators.required]],
    year: [new Date().getFullYear(), [Validators.required, Validators.min(1)]],
  });

  constructor() {
    effect(() => {
      const current = this.selectedBook();
      if (current) {
        this.bookForm.patchValue({
          title: current.title,
          author: current.author,
          year: current.year,
        });
      } else {
        this.bookForm.reset({
          title: '',
          author: '',
          year: new Date().getFullYear(),
        });
      }
    });
  }

  ngOnInit(): void {
    this.onReload();
  }

  onReload(): void {
    this.store.dispatch(BooksActions.loadBooks());
  }

  onSearch(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.store.dispatch(BooksActions.setSearchQuery({ query }));
  }

  onClearSearch(): void {
    this.store.dispatch(BooksActions.setSearchQuery({ query: '' }));
  }

  onSortFieldChange(sortBy: SortField): void {
    this.store.dispatch(
      BooksActions.setSort({ sortBy, sortDirection: this.sortDirection() })
    );
  }

  onToggleSortDirection(): void {
    const nextDirection: SortDirection =
    this.sortDirection() === 'asc' ? 'desc' : 'asc';
    this.store.dispatch(
      BooksActions.setSort({ sortBy: this.sortBy(), sortDirection: nextDirection })
    );
  }

  onSubmit(): void {
    if (this.bookForm.invalid) return;

    const formValue = this.bookForm.getRawValue();
    const editingBook = this.selectedBook();

    if (editingBook) {
      const updated: Book = { ...editingBook, ...formValue };
      this.store.dispatch(BooksActions.updateBook({ book: updated }));
    } else {
      this.store.dispatch(BooksActions.addBook({ book: formValue }));
      this.bookForm.reset({
        title: '',
        author: '',
        year: new Date().getFullYear(),
      });
    }
  }

  onSelectBook(id: string): void {
    this.store.dispatch(BooksActions.selectBook({ id }));
  }

  onCancelEdit(): void {
    this.store.dispatch(BooksActions.selectBook({ id: null }));
  }

  onDeleteBook(id: string): void {
    this.store.dispatch(BooksActions.deleteBook({ id }));
  }
}
