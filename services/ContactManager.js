const fs = require('fs').promises;
const path = require('path');
const Contact = require('../models/Contact');
const Validator = require('../utils/Validator');

class ContactManager {
    constructor(dataFilePath) {
        this.dataFilePath = dataFilePath;
        this.contacts = [];
        this.rl = null;
    }

    async initialize() {
        await this.loadContacts();
    }

    setReadline(rl) {
        this.rl = rl;
    }

    async loadContacts() {
        try {
            const data = await fs.readFile(this.dataFilePath, 'utf8');
            const contactsData = JSON.parse(data);
            this.contacts = contactsData.map(Contact.fromJSON);
        } catch (error) {
            // Si le fichier n'existe pas, créer un tableau vide
            this.contacts = [];
            await this.saveContacts();
        }
    }

    async saveContacts() {
        try {
            const dir = path.dirname(this.dataFilePath);
            await fs.mkdir(dir, { recursive: true });
            const data = JSON.stringify(this.contacts.map(c => c.toJSON()), null, 2);
            await fs.writeFile(this.dataFilePath, data, 'utf8');
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
        }
    }

    ask(question) {
        return new Promise((resolve) => {
            this.rl.question(question, (ans) => resolve(ans.trim()));
        });
    }

    async askContact() {
        const nom = await this.ask("Nom : ");
        const prenom = await this.ask("Prénom : ");
        const adresse = await this.ask("Adresse : ");
        const tel = await this.ask("Téléphone : ");
        const email = await this.ask("Email : ");
        return { nom, prenom, adresse, tel, email };
    }

    async askIdentity() {
        const nom = await this.ask("Nom : ");
        const prenom = await this.ask("Prénom : ");
        const tel = await this.ask("Téléphone : ");
        return { nom, prenom, tel };
    }

    contactExists(nom, prenom, tel, excludeIndex = -1) {
        return this.contacts.some((contact, index) => 
            index !== excludeIndex && 
            contact.matchesIdentity(nom, prenom, tel)
        );
    }

    emailExists(email, excludeIndex = -1) {
        const emailLower = email.trim().toLowerCase();
        return this.contacts.some((contact, index) => 
            index !== excludeIndex && 
            contact.email.toLowerCase() === emailLower
        );
    }

    findContact(nom, prenom, tel) {
        return this.contacts.findIndex(contact => 
            contact.matchesIdentity(nom, prenom, tel)
        );
    }

    async addContact() {
        const { nom, prenom, adresse, tel, email } = await this.askContact();

        if (this.contactExists(nom, prenom, tel)) {
            console.log("Ce contact existe déjà.");
            return false;
        }

        if (this.emailExists(email)) {
            console.log("Ce mail existe déjà.");
            return false;
        }

        if (!Validator.champsVide(nom) || !Validator.champsVide(prenom)) {
            console.log("Le nom et le prénom ne peuvent pas être vides et doivent contenir uniquement des lettres.");
            return false;
        }

        if (!Validator.validTel(tel)) {
            console.log("Le numéro de téléphone n'est pas valide.");
            return false;
        }

        if (!Validator.validEmail(email)) {
            console.log("L'adresse email n'est pas valide.");
            return false;
        }

        const contact = new Contact(nom, prenom, adresse, tel, email);
        this.contacts.push(contact);
        await this.saveContacts();
        console.log("Contact ajouté.");
        return true;
    }

    async searchContact() {
        const { nom, prenom, tel } = await this.askIdentity();
        const index = this.findContact(nom, prenom, tel);

        if (index === -1) {
            console.log("Contact introuvable.");
            return;
        }

        const contact = this.contacts[index];
        console.log(`${contact.nom} ${contact.prenom}`);
        console.log("Adresse:", contact.adresse);
        console.log("Téléphone:", contact.tel);
        console.log("Email:", contact.email);
    }

    async modifyContact() {
        const { nom, prenom, tel } = await this.askIdentity();
        const index = this.findContact(nom, prenom, tel);

        if (index === -1) {
            console.log("Contact introuvable.");
            return false;
        }

        const contact = this.contacts[index];
        console.log("Nouveaux champs (laisser vide pour garder l'ancien) :");

        const newNom = (await this.ask(`Nom (${contact.nom}) : `)) || contact.nom;
        const newPrenom = (await this.ask(`Prénom (${contact.prenom}) : `)) || contact.prenom;
        const newAdresse = (await this.ask(`Adresse (${contact.adresse}) : `)) || contact.adresse;
        const newTel = (await this.ask(`Téléphone (${contact.tel}) : `)) || contact.tel;
        const newEmail = (await this.ask(`Email (${contact.email}) : `)) || contact.email;

        // Validation
        if (this.contactExists(newNom, newPrenom, newTel, index)) {
            console.log("Ce contact existe déjà.");
            return false;
        }

        if (this.emailExists(newEmail, index)) {
            console.log("Ce mail existe déjà.");
            return false;
        }

        if (!Validator.champsVide(newNom) || !Validator.champsVide(newPrenom)) {
            console.log("Le nom et le prénom ne peuvent pas être vides et doivent contenir uniquement des lettres.");
            return false;
        }

        if (!Validator.validTel(newTel)) {
            console.log("Le numéro de téléphone n'est pas valide.");
            return false;
        }

        if (!Validator.validEmail(newEmail)) {
            console.log("L'adresse email n'est pas valide.");
            return false;
        }

        // Mise à jour du contact
        this.contacts[index] = new Contact(newNom, newPrenom, newAdresse, newTel, newEmail);
        await this.saveContacts();
        console.log("Contact modifié.");
        return true;
    }

    async deleteContact() {
        const { nom, prenom, tel } = await this.askIdentity();
        const index = this.findContact(nom, prenom, tel);

        if (index === -1) {
            console.log("Contact introuvable.");
            return false;
        }

        this.contacts.splice(index, 1);
        await this.saveContacts();
        console.log("Contact supprimé.");
        return true;
    }

    displayAllContacts() {
        if (this.contacts.length === 0) {
            console.log("Aucun contact.");
            return;
        }

        console.log("\n=== Liste des contacts ===");
        this.contacts.forEach((contact, index) => {
            console.log(`${index + 1}. ${contact.nom} ${contact.prenom}`);
            console.log(`   Téléphone: ${contact.tel}`);
            console.log(`   Email: ${contact.email}`);
            console.log(`   Adresse: ${contact.adresse}`);
            console.log();
        });
    }

    displayMenu() {
        console.log("\n=== Gestion de contacts ===");
        console.log("1. Ajouter un contact");
        console.log("2. Rechercher un contact");
        console.log("3. Modifier un contact");
        console.log("4. Supprimer un contact");
        console.log("5. Afficher tous les contacts");
        console.log("0. Quitter");
    }
}

module.exports = ContactManager;