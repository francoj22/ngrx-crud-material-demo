# NgRx `createFeature` + `@ngrx/entity` CRUD, Search, Sort & Unit Tests

This runnable Angular 19 + NgRx project implements full **CRUD**, **search filtering**, **sorting controls**, and a complete **Jasmine/Karma unit test suite** using Material.

---

## How to Run App & Unit Tests Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Run the app:**
   ```bash
   npm start
   ```
   Open `http://localhost:4200`.
3. **Run the unit tests:**
   ```bash
   npm test
   ```

---

## Unit Test Coverage Included

* **`src/app/books/books.reducer.spec.ts`:**
  * Tests all `createFeature` reducer transitions (`loadBooks`, `loadBooksSuccess`, `addBookSuccess`, `updateBookSuccess`, `deleteBookSuccess`, `setSearchQuery`, `setSort`).
  * Tests auto-generated selectors and `extraSelectors` (`selectAll`, `selectTotal`, `selectSelectedBook`, `selectFilteredBooks`, and `selectFilteredAndSortedBooks`) via `.projector(...)`.
* **`src/app/books/books.effects.spec.ts`:**
  * Uses `provideMockActions` and `TestBed.runInInjectionContext(...)` to test functional effects (`loadBooks$`, `addBook$`, `updateBook$`, `deleteBook$`) for both success and error paths.
* **`src/app/app.component.spec.ts`:**
  * Uses `provideMockStore` (`MockStore`) to verify component rendering from Signal selectors and `store.dispatch(...)` calls on init, form submission, sorting toggle, and delete.
