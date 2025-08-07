import express from "express";
import axios from "axios";
import pg from "pg";
import dotenv from "dotenv";

const port = 3000;
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
dotenv.config();

const dbPassword = process.env.db_password



const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "BookReview",
  password: `${dbPassword}`,
  port: 5433,
});
db.connect();

let title = "";
let coverUrl = "";
let author;
let notes = "";
let ratings;
let reader_name = "";
let date_read;
let created_at;
let error;




app.get("/", async(req, res) => {
    const result = await db.query("SELECT * FROM read_books");
    const datas = result.rows;
    error = "";
    res.render("index.ejs", {
        page: "home",
        active: "active",
        coverUrl: coverUrl,
        datas: datas
    })
});

app.get("/addBooks", (req, res) => {
    
    res.render("addbooks.ejs", {
        page: "addbook",
        active: "active",
        error: error
    })
    return
});

app.post("/add", async(req, res) => {
    const user_title = req.body.title;
    notes = req.body.notes;
    ratings = req.body.rating;
    reader_name = req.body.reader_name;
    date_read = req.body.date_read;
    
    
    const dateTime = new Date();
    created_at = dateTime.toLocaleString();

    const userAuthor = req.body.author;
    
    try {
        const result = await axios.get(`https://openlibrary.org/search.json?title=${encodeURIComponent(user_title)}`);
        const data = await result.data.docs[0];
        const coverId = await data.cover_i;
        author = data.author_name ? data.author_name[0] : userAuthor;
        title = data.title ? data.title : user_title;
        coverUrl = `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
        
        
    } catch(err) {

    }
    try{
        await db.query("INSERT INTO read_books (title, author, notes, rating, reader_name, date_read, cover_url, created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",[title, author, notes, ratings, reader_name, date_read, coverUrl, created_at]);
    } catch(err){
        error = "This user already submitted this book"
        res.render("addbooks.ejs", {
        page: "addbook",
        active: "active",
        error: error
    });
    return
    }
    
    res.redirect("/")
});


app.post("/delete/:id", async (req, res) => {
  const bookId = req.params.id;

  try {
    await db.query("DELETE FROM read_books WHERE id = ($1)", [bookId]);
    res.redirect("/"); // Go back to homepage after deleting
  } catch (err) {
    console.error("Error deleting book:", err.stack);
    res.status(500).send("Something went wrong while deleting.");
  }
});



app.get("/review/:id", async(req, res) => {
    const id = req.params.id;
    
    const result = await db.query("SELECT * FROM read_books WHERE id = $1",[id]);
    const datas = result.rows[0];

    
    res.render("review.ejs", {
        data: datas,
        page: "review",
        active: "active",
        error: error
    })
    return
});


app.post("/edit/:id", async (req, res) => {
  const id = req.params.id;
  const updatedNote = req.body.notes;

  try {
    await db.query("UPDATE read_books SET notes = $1 WHERE id = $2", [updatedNote, id]);
    res.redirect(`/review/${id}`); // Redirect back to the review page
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating the note");
  }
});



app.listen(port, () => {
    console.log(`Server is running on port http://localhost:${port}`);
});