import app from './app.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`EventGrid backend listening on http://localhost:${PORT}`);
});
