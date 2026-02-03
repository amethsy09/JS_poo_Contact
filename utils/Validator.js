class Validator {
    static validEmail(email) {
        const emailRegex = /^[a-zA-Z0-9]+(?:\.[a-zA-Z0-9]+)*@[a-zA-Z0-9-]+\.[a-zA-Z]{2,6}$/;
        return emailRegex.test(email);
    }

    static validTel(tel) {
        const telRegex = /^\+221(70|76|77|78)\d{7}$/;
        return telRegex.test(tel);
    }

    static champsVide(valeur) {
        return valeur.trim().length > 0 && /^[A-Za-z]+$/.test(valeur.trim());
    }
}

module.exports = Validator;