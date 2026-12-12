// ========================================
// COMMUNECONNECT
// PAGE DE CONNEXION
// ========================================

// Récupération des éléments

const loginForm = document.getElementById('loginForm');

const loginEmail = document.getElementById('loginEmail');

const loginPassword = document.getElementById('loginPassword');

const loginMessage = document.getElementById('loginMessage');

const loginButton = document.getElementById('loginButton');

// ========================================
// AFFICHER / MASQUER LE MOT DE PASSE
// ========================================

const togglePassword = document.querySelector('.password-toggle');

if (togglePassword && loginPassword) {
    togglePassword.addEventListener('click', function (event) {
        event.preventDefault();

        if (loginPassword.type === 'password') {
            loginPassword.type = 'text';

            togglePassword.textContent = '🙈';

            togglePassword.setAttribute(
                'aria-label',
                'Masquer le mot de passe'
            );
        } else {
            loginPassword.type = 'password';

            togglePassword.textContent = '👁';

            togglePassword.setAttribute(
                'aria-label',
                'Afficher le mot de passe'
            );
        }
    });
}

// ========================================
// ENVOYER LE FORMULAIRE À PHP
// ========================================

if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const email = loginEmail.value.trim();

        const motDePasse = loginPassword.value;

        // Vérification des champs

        if (email === '' || motDePasse === '') {
            afficherMessage('Veuillez remplir tous les champs.', 'error');

            return;
        }

        // Désactiver le bouton pendant l'envoi

        if (loginButton) {
            loginButton.disabled = true;
        }

        afficherMessage('Connexion en cours...', 'success');

        try {
            // Envoyer les données à PHP

            const response = await fetch(
                '../../backend/authentification/connexion.php',
                {
                    method: 'POST',
                    body: new FormData(loginForm),
                }
            );

            const resultat = await response.json();

            if (resultat.success) {
                afficherMessage(resultat.message, 'success');

                // Redirection selon le rôle de l'utilisateur
                if (resultat.role === 'administrateur') {
                    window.location.href =
                        '../administration/tableau-de-bord.html';
                } else {
                    window.location.href = '../citoyen/tableau-de-bord.html';
                }
            }
        } catch (erreur) {
            console.error('Erreur :', erreur);

            afficherMessage(
                'Impossible de contacter le serveur. Vérifiez que XAMPP fonctionne.',
                'error'
            );
        } finally {
            if (loginButton) {
                loginButton.disabled = false;
            }
        }
    });
}

// ========================================
// AFFICHER LES MESSAGES
// ========================================

function afficherMessage(message, type) {
    if (!loginMessage) return;

    loginMessage.textContent = message;

    loginMessage.className = 'login-message ' + type;
}
