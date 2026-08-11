import dotenv from 'dotenv';
import express from 'express';
import mysql from 'mysql2';

// Load env variables
dotenv.config({ path: 'C:/Users/shieq/OneDrive/Desktop/BarberShop_marlon/.env' });

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Create MySQL connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'Anaquinnlamenico_09',
  database: process.env.DB_NAME || 'reviews_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection
db.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    process.exit(1);
  }
  console.log('Successfully connected to MySQL!');
  connection.release();
});

// Routes
app.get('/api/reviews', (req, res) => {
  db.query('SELECT id, name, reviewText, rating, email, date FROM reviews', (err, results) => {
    if (err) {
      console.error('Error fetching reviews:', err);
      return res.status(500).json({ message: 'Error fetching reviews' });
    }
    res.json(results);
  });
});

app.post('/api/reviews', (req, res) => {
  const { name, reviewText, rating, email, date } = req.body;

  // Basic validation
  if (!name || !reviewText || !rating || !email || !date) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const insertQuery = `
    INSERT INTO reviews (name, reviewText, rating, email, date)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(insertQuery, [name, reviewText, rating, email, date], (err, results) => {
    if (err) {
      console.error('Error inserting review:', err);
      return res.status(500).json({ message: 'Error saving review' });
    }
    res.status(201).json({ id: results.insertId, name, reviewText, rating, email, date });
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});