import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import pkg from 'pg';

const { Pool } = pkg;
// Load env variables
dotenv.config({ override: true });


const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Create MySQL connection pool
const db = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  ssl : {
    rejectUnauthorized: false
  }
});

// Test connection
db.connect((err) => {
  if (err) {
    console.error('Error connecting to postgreSQL:', err);
    process.exit(1);
  }
  console.log('Successfully connected to postgreSQL!');
});

// Routes
app.post('/api/reviews', (req, res) => {
  const { name, position,review,rating} = req.body;
  if (!name || !position || !review || !rating) {
    return res.status(400).json({ message: 'name , review , position , rating are required' });
  }
  const query = 'INSERT INTO reviews (name, position, review, rating) VALUES ($1, $2, $3, $4)';
  db.query(query, [name, position || null, review, rating] , (err, result) => {
    if (err) {
      console.error('Error inserting review:', err);
      return res.status(500).json({ message: 'Error saving review' });
    }
    res.json({ message: 'Review added successfully' });
  });
});

app.get('/api/reviews', (req, res) => {
  db.query('SELECT id, name, position, review, rating FROM reviews ORDER BY id DESC', (err, results) => {
    if (err) {
      console.error('Error fetching reviews:', err);
      return res.status(500).json({ message: 'Error fetching reviews' });
    }
    res.json(results.rows);
  });
});



const PORT = process.env.PORT || 15191;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});