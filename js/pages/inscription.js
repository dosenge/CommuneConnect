// ========================================
// COMMUNECONNECT
// INSCRIPTION CITOYEN
// ========================================

const registerForm = document.getElementById('registerForm');

const registerPassword = document.getElementById('registerPassword');
const confirmPassword = document.getElementById('confirmPassword');

const registerMessage = document.getElementById('registerMessage');

// ========================================
// AFFICHER / MASQUER LES MOTS DE PASSE
// ========================================

const passwordButtons = document.querySelectorAll('.password-toggle');

passwordButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        const targetId = button.dataset.target;
        const input = document.getElementById(targetId);

        if (!input) return;

        if (input.type === 'password') {
            input.type = 'text';
            button.textContent = '🙈';
        } else {
            input.type = 'password';
            button.textContent = '👁';
        }
    });
});

// ========================================
// ENVOYER LE FORMULAIRE À PHP
// ========================================

registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    // Vérifier la correspondance des mots de passe
    if (registerPassword.value !== confirmPassword.value) {
        afficherMessageInscription(
            'Les mots de passe ne correspondent pas.',
            'error'
        );
        confirmPassword.focus();
        return;
    }

    // Vérifier la longueur du mot de passe
    if (registerPassword.value.length < 8) {
        afficherMessageInscription(
            'Le mot de passe doit contenir au moins 8 caractères.',
            'error'
        );
        return;
    }

    // Vérifier les conditions d'utilisation
    const acceptTerms = document.getElementById('acceptTerms');

    if (!acceptTerms.checked) {
        afficherMessageInscription(
            "Veuillez accepter les conditions d'utilisation.",
            'error'
        );
        return;
    }

    // Désactiver le bouton pendant l'envoi
    const submitButton = registerForm.querySelector('[type="submit"]');
    submitButton.disabled = true;

    afficherMessageInscription(
        'Création de votre compte en cours...',
        'success'
    );

    try {
        // Envoyer les données à PHP
        const response = await fetch(
            '../../backend/authentification/inscription.php',
            {
                method: 'POST',
                body: new FormData(registerForm),
            }
        );

        const resultat = await response.json();

        if (resultat.success) {
            afficherMessageInscription(resultat.message, 'success');

            registerForm.reset();
        } else {
            afficherMessageInscription(resultat.message, 'error');
        }
    } catch (erreur) {
        console.error('Erreur :', erreur);

        afficherMessageInscription(
            'Impossible de contacter le serveur. Vérifiez que XAMPP fonctionne.',
            'error'
        );
    } finally {
        submitButton.disabled = false;
    }
});

// ========================================
// AFFICHER LES MESSAGES
// ========================================

function afficherMessageInscription(message, type) {
    registerMessage.textContent = message;
    registerMessage.className = 'login-message ' + type;
}
