// services/Application.js
const readline = require('readline');
const ContactManager = require('./ContactManager');
const path = require('path');

class Application {
    constructor(parameters = {}) {
        this.dataFile = parameters.dataFile || './data/contacts.json';
        this.contactManager = new ContactManager(this.dataFile);
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }
    
    async initialize() {
        this.contactManager.setReadline(this.rl);
        await this.contactManager.initialize();
        console.log("=== Application de Gestion de Contacts ===");
        console.log("Données chargées depuis:", this.dataFile);
    }

    async run() {
        try {
            await this.initialize();
            
            while (true) {
                console.log("\n=== MENU PRINCIPAL ===");
                console.log("1. Ajouter un contact");
                console.log("2. Rechercher un contact");
                console.log("3. Modifier un contact");
                console.log("4. Supprimer un contact");
                console.log("5. Afficher tous les contacts");
                console.log("0. Quitter");
                
                const choix = await this.contactManager.ask("Votre choix : ");

                switch (choix) {
                    case '1':
                        await this.contactManager.addContact();
                        break;
                    case '2':
                        await this.contactManager.searchContact();
                        break;
                    case '3':
                        await this.contactManager.modifyContact();
                        break;
                    case '4':
                        await this.contactManager.deleteContact();
                        break;
                    case '5':
                        this.contactManager.displayAllContacts();
                        break;
                    case '0':
                        console.log("Au revoir !");
                        this.rl.close();
                        return;
                    default:
                        console.log("Choix invalide.");
                }
            }
        } catch (error) {
            console.error("Erreur:", error);
            this.rl.close();
        }
    }
}

module.exports = Application;