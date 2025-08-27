import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "BookReview",
  password: "dana22",
  port: 5432,
});

db.connect();

let books = [];

app.use(bodyParser.urlencoded({extended: true}));
app.use(express.json());
app.use(express.static("public"));

app.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM book ORDER BY id ASC");
    books =result.rows;
    res.render("index.ejs", { books });
  } catch(err) {
    console.log(err);
  }
});
//add new book
app.get("/add", (req,res) => {
   res.render("NewBook.ejs" ,{ book: null, action: "/add" });
});

app.post("/add", async (req, res) => {
  const title = req.body.newtitle;
  const author = req.body.newauthor;
  const rating = req.body.newrating;
  const notes = req.body.newnotes;
  const readmore = req.body.newreadmore;
  const date = new Date();
  const link = req.body.newlink;
  const isbn = req.body.newisbn;
  const cover = `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;

  try{
    await db.query("INSERT INTO book (title,author,rating,notes,readmore,date_read,amazonlink,cover,isbn) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
      [title,author,rating,notes,readmore,date,link,cover,isbn]
    );
    res.redirect("/");
  } catch(err) {
    console.log(err);
  }
});
//edit a book
app.get("/edit/:id", async(req,res) => {
  const {id} = req.params;
  try {
    const result = await db.query("SELECT * FROM book WHERE id = ($1) ",[id]);

     res.render("NewBook.ejs" ,{ book: result.rows[0], action: `/edit/${id}` });
  } catch(err) {
    console.log(err);
  } 
});

app.post("/edit/:id",async(req,res) => {
  const {id} = req.params;
 const title = req.body.newtitle;
  const author = req.body.newauthor;
  const rating = req.body.newrating;
  const notes = req.body.newnotes;
  const readmore = req.body.newreadmore;
  const date = new Date();
  const link = req.body.newlink;
  const isbn = req.body.newisbn;
  const cover = `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;
  
  try {
    await db.query("UPDATE book SET title = ($1),author = ($2),rating = ($3),notes = ($4),readmore = ($5),date_read = ($6),amazonlink = ($7),isbn = ($8),cover = ($9) WHERE id = ($10)",
      [title,author,rating,notes,readmore,date,link,isbn,cover,id]
    );
    res.redirect("/");
  } catch(err) {
    console.log(err);
  }
});
//delete a book
app.get("/delete/:id", async(req,res) => {
  const {id} = req.params;
  try {
    await db.query("DELETE  FROM book WHERE id = ($1)",[id]);
    res.redirect("/");
  } catch(err) {
    console.log(err);
  }
})

app.listen(port, () => {
    console.log(`server is listening port ${port}`);
});