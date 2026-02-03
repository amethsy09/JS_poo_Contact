// index.js (à la racine)
const Application = require('./services/Application');

const app = new Application({ dataFile: './data/contacts.json' });
app.run().catch(error => {
    console.error("Erreur fatale:", error);
    process.exit(1);
});