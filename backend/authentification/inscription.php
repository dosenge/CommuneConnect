<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/database.php';

// Fonction pour envoyer une réponse JSON
function repondre($success, $message, $code = 200)
{
    http_response_code($code);

    echo json_encode([
        'success' => $success,
        'message' => $message
    ]);

    exit;
}

// Vérifier la méthode HTTP
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    repondre(false, 'Méthode non autorisée.', 405);
}

// Récupérer les informations du formulaire
$nom = trim($_POST['nom'] ?? '');
$postnom = trim($_POST['postnom'] ?? '');
$prenom = trim($_POST['prenom'] ?? '');
$sexe = $_POST['sexe'] ?? '';
$dateNaissance = $_POST['dateNaissance'] ?? '';
$lieuNaissance = trim($_POST['lieuNaissance'] ?? '');
$commune = $_POST['commune'] ?? '';
$quartier = trim($_POST['quartier'] ?? '');
$adresse = trim($_POST['adresse'] ?? '');
$telephone = trim($_POST['telephone'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirmPassword'] ?? '';
$acceptTerms = $_POST['acceptTerms'] ?? '';

// Vérifier les champs obligatoires
if (
    $nom === '' ||
    $postnom === '' ||
    $prenom === '' ||
    $sexe === '' ||
    $dateNaissance === '' ||
    $commune === '' ||
    $telephone === '' ||
    $email === '' ||
    $password === '' ||
    $confirmPassword === ''
) {
    repondre(false, 'Veuillez remplir tous les champs obligatoires.', 400);
}

// Vérifier l'acceptation des conditions
if ($acceptTerms !== '1') {
    repondre(false, 'Vous devez accepter les conditions d’utilisation.', 400);
}

// Vérifier l'adresse e-mail
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    repondre(false, 'Adresse e-mail invalide.', 400);
}

// Vérifier le sexe
if (!in_array($sexe, ['masculin', 'feminin'], true)) {
    repondre(false, 'Veuillez sélectionner un sexe valide.', 400);
}

// Vérifier le mot de passe
if (strlen($password) < 8) {
    repondre(false, 'Le mot de passe doit contenir au moins 8 caractères.', 400);
}

if ($password !== $confirmPassword) {
    repondre(false, 'Les mots de passe ne correspondent pas.', 400);
}

// Correspondance entre les valeurs HTML et la base de données
$communes = [
    'bandalungwa' => 'Bandalungwa',
    'barumbu' => 'Barumbu',
    'bumbu' => 'Bumbu',
    'gombe' => 'Gombe',
    'kalamu' => 'Kalamu',
    'kinshasa' => 'Kinshasa',
    'kasa-vubu' => 'Kasa-Vubu',
    'kimbanseke' => 'Kimbanseke',
    'kinsenso' => 'Kisenso',
    'lemba' => 'Lemba',
    'limete' => 'Limete',
    'lingwala' => 'Lingwala',
    'makala' => 'Makala',
    'maluku' => 'Maluku',
    'masina' => 'Masina',
    'matete' => 'Matete',
    'mont-ngafula' => 'Mont-Ngafula',
    'ndjili' => 'Ndjili',
    'ngaba' => 'Ngaba',
    'ngaliema' => 'Ngaliema',
    'ngiri-ngiri' => 'Ngiri-Ngiri',
    'nsele' => 'Nsele',
    'selembao' => 'Selembao'
];

// Vérifier la commune sélectionnée
if (!isset($communes[$commune])) {
    repondre(false, 'Commune sélectionnée invalide.', 400);
}

$nomCommune = $communes[$commune];

try {

    // Récupérer l'identifiant de la commune
    $requeteCommune = $pdo->prepare(
        "SELECT id FROM communes WHERE nom = :nom"
    );

    $requeteCommune->execute([
        'nom' => $nomCommune
    ]);

    $communeData = $requeteCommune->fetch();

    if (!$communeData) {
        repondre(false, 'Commune introuvable dans la base de données.', 400);
    }

    $communeId = $communeData['id'];

    // Vérifier si l'adresse e-mail existe déjà
    $requeteEmail = $pdo->prepare(
        "SELECT id FROM utilisateurs WHERE email = :email"
    );

    $requeteEmail->execute([
        'email' => $email
    ]);

    if ($requeteEmail->fetch()) {
        repondre(false, 'Cette adresse e-mail est déjà utilisée.', 409);
    }

    // Hacher le mot de passe
    $motDePasseHache = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    // Enregistrer le citoyen
    $requete = $pdo->prepare("
        INSERT INTO utilisateurs (
            nom,
            postnom,
            prenom,
            email,
            telephone,
            sexe,
            date_naissance,
            lieu_naissance,
            mot_de_passe,
            role,
            commune_id,
            quartier,
            adresse
        ) VALUES (
            :nom,
            :postnom,
            :prenom,
            :email,
            :telephone,
            :sexe,
            :date_naissance,
            :lieu_naissance,
            :mot_de_passe,
            'citoyen',
            :commune_id,
            :quartier,
            :adresse
        )
    ");

    $requete->execute([
        'nom' => $nom,
        'postnom' => $postnom,
        'prenom' => $prenom,
        'email' => $email,
        'telephone' => $telephone,
        'sexe' => $sexe,
        'date_naissance' => $dateNaissance,
        'lieu_naissance' => $lieuNaissance ?: null,
        'mot_de_passe' => $motDePasseHache,
        'commune_id' => $communeId,
        'quartier' => $quartier ?: null,
        'adresse' => $adresse ?: null
    ]);

    repondre(
        true,
        'Votre compte citoyen a été créé avec succès !'
    );
} catch (PDOException $e) {

    error_log($e->getMessage());

    repondre(
        false,
        'Une erreur est survenue lors de la création du compte.',
        500
    );
}
