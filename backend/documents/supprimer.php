
<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/database.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);

        echo json_encode([
            'success' => false,
            'message' => 'Méthode non autorisée.'
        ]);

        exit;
    }

    $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);

    if (!$id || $id <= 0) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Identifiant du document invalide.'
        ]);

        exit;
    }

    $requete = $pdo->prepare(
        'DELETE FROM types_documents WHERE id = :id'
    );

    $requete->execute([
        'id' => $id
    ]);

    if ($requete->rowCount() === 0) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Document introuvable.'
        ]);

        exit;
    }

    echo json_encode([
        'success' => true,
        'message' => 'Document supprimé définitivement.'
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la suppression du document.'
    ]);
}
