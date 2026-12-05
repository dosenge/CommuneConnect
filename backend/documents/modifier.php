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

$id = $_POST['id'] ?? null;
$reference = trim($_POST['reference_document'] ?? '');
$nom = trim($_POST['nom'] ?? '');
$categorie = trim($_POST['categorie'] ?? '');
$frais = $_POST['frais'] ?? null;
$statut = $_POST['statut'] ?? '';

if (
    empty($id) ||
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
    $sql = "UPDATE types_documents
            SET reference_document = :reference,
                nom = :nom,
                categorie = :categorie,
                frais = :frais,
                statut = :statut
            WHERE id = :id";

    $requete = $pdo->prepare($sql);

    $requete->execute([
        ':reference' => $reference,
        ':nom' => $nom,
        ':categorie' => $categorie,
        ':frais' => $frais,
        ':statut' => $statut,
        ':id' => $id
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Document modifié avec succès.'
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la modification du document.'
    ]);
}
