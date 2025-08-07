🛠 Requirements
Node.js
PostgreSQL installed and running locally
Internet connection for fetching book covers via Open Library API

Clone the repository
git clone https://github.com/Ekwaghanju/book_review.git
cd book_review

Install dependencies
npm install

Install Axios (used for fetching book cover data from the API)
npm install axios

Make sure you have PostgreSQL installed and create a new database named BookReview.
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "BookReview",
  password: "your_password_here",
  port: 5433,
});
Update your actual password in the config or use environment variables for better security.

Use the following SQL to create the read_books table in your BookReview database:
CREATE TABLE read_books (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  notes TEXT,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  reader_name TEXT,
  date_read DATE,
  cover_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (title,reader_name)
);


📚 Features
Add a book with title, author, rating, and personal notes (you dont necessarily need to know the author's name, it will be updated)
Automatically fetches book cover from Open Library API
Edit or delete previously added reviews
