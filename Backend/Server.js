
// CN5006 Online Library Backend
// Compatible with Mongoose v7+

// Import required packages
var express = require("express");
const cors = require("cors");

// Import Books Schema
let Books = require('./BooksSchema');

// Import MongoDB connection
const connectDB = require('./MongodbConnect');

console.log("Server2k25");

// Create Express application
var app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

// Default route
app.get('/', function(req, res) {
    console.log("this is default");
    res.send("This is default");
});

// About route
app.get('/about', async function(req, res) {
    try {
        const count = await Books.countDocuments();

        res.send(
            "MongoDB, Express, React and Mongoose app. Total books: " + count
        );
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 1. Display all books
app.get('/allbooks', async (req, res) => {
    try {
        const d = await Books.find();
        return res.json(d);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Display one book using ID
app.get('/getbook/:id', async (req, res) => {
    try {
        let id = req.params.id;

        const book = await Books.findById(id);

        if (book) {
            console.log("Found book:", book);
            return res.json(book);
        } else {
            return res.status(404).json({
                error: "No book found"
            });
        }

    } catch (err) {
        return res.status(400).json({
            error: err.message
        });
    }
});

// 3. Add a new book
app.post('/addbooks', function(req, res) {
    console.log("Ref", req.body);

    let newbook = new Books(req.body);

    console.log("newbook->", newbook);

    newbook.save()
        .then(todo => {
            res.status(200).json({
                books: 'book added successfully'
            });
        })
        .catch(err => {
            res.status(400).send('adding new book failed');
        });
});

// 4. Update a book by ID
app.post('/updatebook/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const update = {
            booktitle: req.body.booktitle,
            PubYear: req.body.PubYear,
            author: req.body.author,
            Topic: req.body.Topic,
            formate: req.body.formate
        };

        console.log("Update request:", { id, update });

        const updatedBook = await Books.findByIdAndUpdate(
            id,
            { $set: update },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedBook) {
            return res.status(404).json({
                error: 'Book not found'
            });
        }

        return res.status(200).json({
            message: 'Book updated successfully',
            book: updatedBook
        });

    } catch (err) {
        console.error('Update error:', err);

        return res.status(500).json({
            error: 'Failed to update book',
            details: err.message
        });
    }
});

// 5. Delete a book by ID
app.post('/deleteBook/:id', async (req, res) => {
    try {
        const id = req.params.id;

        console.log("Deleting book:", id);

        const deletedBook = await Books.findByIdAndDelete(id);

        if (!deletedBook) {
            return res.status(404).json({
                error: 'Book not found'
            });
        }

        res.status(200).send('Book Deleted');

    } catch (err) {
        console.error('Delete error:', err);

        res.status(500).json({
            error: 'Failed to delete book',
            details: err.message
        });
    }
});

// Start server after MongoDB connection
(async () => {
    try {
        await connectDB();

        app.listen(5000, () => {
            console.log('Server running on port 5000');
        });

    } catch (err) {
        console.error('Server startup failed:', err.message);
        process.exit(1);
    }
})();
