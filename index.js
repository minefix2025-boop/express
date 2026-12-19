const express = require('express');

const app = express();
const PORT = process.env.PORT || 7777;

app.use(express.json());

const films = [
  {
    id: 1,
    title: 'Inception',
    year: 2010,
    genre: 'Science fiction',
    rating: 8.8
  },
  {
    id: 2,
    title: 'Interstellar',
    year: 2014,
    genre: 'Science fiction',
    rating: 8.7
  },
  {
    id: 3,
    title: 'The Dark Knight',
    year: 2008,
    genre: 'Action',
    rating: 9.0
  },
  {
    id: 4,
    title: 'The Matrix',
    year: 1999,
    genre: 'Science fiction',
    rating: 8.7
  },
  {
    id: 5,
    title: 'The Lord of the Rings: The Fellowship of the Ring',
    year: 2001,
    genre: 'Fantasy',
    rating: 8.9
  }
];

app.get('/', (req, res) => {
  res.json({
    message: 'Movies API is running',
    endpoints: ['/films', '/films/:id', '/health']
  });
});

app.get('/films', (req, res) => {
  res.json(films);
});

app.get('/films/:id', (req, res) => {
  const film = films.find(item => item.id === Number(req.params.id));

  if (!film) {
    return res.status(404).json({ error: 'Film not found' });
  }

  res.json(film);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
  });
}

module.exports = app;
