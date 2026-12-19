const express = require('express');

const app = express();
const PORT = process.env.PORT || 7777;

app.use(express.json());

const films = [
  {
    id: 1,
    title: 'yulduzlar urush1',
    year: 2010,
    janr: 'Ilmiy fantastika',
    reyting: 8.8
  },
  {
    id: 2,
    title: 'uyda y0lg1z',
    year: 2014,
    janr: 'Ilmiy fantastika',
    reyting: 8.7
  },
  {
    id: 3,
    title: 'uyda y0lg1z 2',
    year: 2008,
    janr: 'Jangari',
    reyting: 9.0
  },
  {
    id: 4,
    title: 'uyda y0lg1z 3',
    year: 1999,
    janr: 'Ilmiy fantastika',
    reyting: 8.7
  },
  {
    id: 5,
    title: ' 4',
    year: 2001,
    janr: 'Fantastika',
    reyting: 8.9
  }
];
app.get('/', (req, res) => {
  res.json({
    message: 'shu s1lkaga k1r1n',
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
