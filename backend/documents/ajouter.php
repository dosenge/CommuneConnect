
<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);
    exit;
}

$reference = trim($_POST['reference_document'] ?? '');
$nom = trim($_POST['nom'] ?? '');
$categorie = trim($_POST['categorie'] ?? '');
$frais = $_POST['frais'] ?? null;
$statut = $_POST['statut'] ?? 'actif';

if (
    empty($reference) ||
    empty($nom) ||
    empty($categorie) ||
    !is_numeric($frais) ||
    !in_array($statut, ['actif', 'desactive'])
) {
    echo json_encode([
        'success' => false,
        'message' => 'Veuillez remplir correctement tous les champs.'
    ]);
    exit;
}

try {
    $sql = "INSERT INTO types_documents
            (reference_document, nom, categorie, frais, statut)
            VALUES
            (:reference, :nom, :categorie, :frais, :statut)";

    $requete = $pdo->prepare($sql);

    $requete->execute([
        ':reference' => $reference,
        ':nom' => $nom,
        ':categorie' => $categorie,
        ':frais' => $frais,
        ':statut' => $statut
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Document ajouté avec succès.'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de l’ajout du document.'
    ]);
}
