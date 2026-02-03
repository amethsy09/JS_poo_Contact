class Contact {
    constructor(nom, prenom, adresse, tel, email) {
        this.nom = nom;
        this.prenom = prenom;
        this.adresse = adresse;
        this.tel = tel;
        this.email = email;
        this.nomKey = nom.trim().toLowerCase();
        this.prenomKey = prenom.trim().toLowerCase();
    }

    toJSON() {
        return {
            nom: this.nom,
            prenom: this.prenom,
            adresse: this.adresse,
            tel: this.tel,
            email: this.email,
            nomKey: this.nomKey,
            prenomKey: this.prenomKey
        };
    }

    static fromJSON(data) {
        return new Contact(
            data.nom,
            data.prenom,
            data.adresse,
            data.tel,
            data.email
        );
    }

    matchesIdentity(nom, prenom, tel) {
        const nomKey = nom.trim().toLowerCase();
        const prenomKey = prenom.trim().toLowerCase();
        return (
            this.nomKey === nomKey &&
            this.prenomKey === prenomKey &&
            this.tel === tel
        );
    }
}

module.exports = Contact;