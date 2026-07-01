const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`  Clap Cafe Server is running on port ${PORT}`);
  console.log(`  Access the site locally at http://localhost:${PORT}`);
  console.log(`=================================================`);
});
