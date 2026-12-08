// Fichier IA: Comment gérer les erreurs Firestore en un fichier pour que l'utilisateur puisse clairement comprendre?
// Traduit une erreur Firestore en message clair pour l'utilisateur.
// Codes d'erreur : https://firebase.google.com/docs/reference/js/firestore_.firestoreerrorcode
export function messageErreurFirestore(e: any): string {
  // L'erreur complète reste visible dans le terminal d'Expo (utile pour le lien de création d'un index)
  console.error(e);

  switch (e?.code) {
    case "permission-denied":
      return "Accès refusé à la base de données. Reconnecte-toi.";
    case "unavailable":
      return "Impossible de joindre le serveur. Vérifie ta connexion Internet.";
    case "failed-precondition":
      return "Un index Firestore est manquant. Ouvre le lien affiché dans le terminal pour le créer.";
    default:
      return e?.message ?? "Une erreur inattendue est survenue.";
  }
}
