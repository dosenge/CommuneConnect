<?php

// =====================================================
// COMMUNECONNECT
// AUTHENTIFICATION DES UTILISATEURS
// =====================================================


// =====================================================
// 1. INITIALISATION
// =====================================================

session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/database.php';


// =====================================================
// 2. VÉRIFICATION DE LA MÉTHODE HTTP
// =====================================================

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}


// =====================================================
// 3. RÉCUPÉRATION DES DONNÉES DU FORMULAIRE
// =====================================================

$email = trim($_POST['email'] ?? '');

$motDePasse = $_POST['password'] ?? '';


// =====================================================
// 4. VALIDATION DES CHAMPS
// =====================================================

if ($email === '' || $motDePasse === '') {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Veuillez remplir tous les champs.'
    ]);

    exit;
}


// =====================================================
// 5. AUTHENTIFICATION DE L'UTILISATEUR
// =====================================================

try {

    // Préparer la requête SQL
    $requete = $pdo->prepare("
        SELECT
            id,
            nom,
            postnom,
            prenom,
            email,
            mot_de_passe,
            role,
            statut
        FROM utilisateurs
        WHERE email = :email
        LIMIT 1
    ");

    // Exécuter la requête
    $requete->execute([
        ':email' => $email
    ]);

    // Récupérer l'utilisateur
    $utilisateur = $requete->fetch(PDO::FETCH_ASSOC);


    // =================================================
    // 6. VÉRIFICATION DU MOT DE PASSE
    // =================================================

    if (
        !$utilisateur ||
        !password_verify($motDePasse, $utilisateur['mot_de_passe'])
    ) {

        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Adresse e-mail ou mot de passe incorrect.'
        ]);

        exit;
    }


    // =================================================
    // 7. VÉRIFICATION DU STATUT DU COMPTE
    // =================================================

    if ($utilisateur['statut'] !== 'actif') {

        http_response_code(403);

        echo json_encode([
            'success' => false,
            'message' => 'Votre compte est suspendu. Contactez l’administration.'
        ]);

        exit;
    }


    // =================================================
    // 8. CRÉATION DE LA SESSION UTILISATEUR
    // =================================================

    session_regenerate_id(true);

    $_SESSION['utilisateur_id'] = $utilisateur['id'];

    $_SESSION['utilisateur_nom'] = $utilisateur['nom'];

    $_SESSION['utilisateur_prenom'] = $utilisateur['prenom'];

    $_SESSION['utilisateur_email'] = $utilisateur['email'];

    $_SESSION['utilisateur_role'] = $utilisateur['role'];


    // =================================================
    // 9. RÉPONSE EN CAS DE SUCCÈS
    // =================================================

    echo json_encode([
        'success' => true,
        'message' => 'Connexion réussie.',
        'role' => $utilisateur['role'],
        'utilisateur' => [
            'id' => $utilisateur['id'],
            'nom' => $utilisateur['nom'],
            'prenom' => $utilisateur['prenom'],
            'email' => $utilisateur['email'],
            'role' => $utilisateur['role']
        ]
    ]);


    // =====================================================
    // 10. GESTION DES ERREURS
    // =====================================================

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Une erreur est survenue lors de la connexion à la base de données.'
    ]);
}
