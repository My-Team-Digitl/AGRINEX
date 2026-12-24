# Point d'intégration API Email (AGRINEX)

C'est ici que se trouve **le seul endroit à modifier / configurer** pour relier votre API email au site et envoyer les emails de vérification d'adresse.

## 1. Où mettre la clé API

Dans `backend/.env` (voir `backend/.env.example`) :

```env
# Fournisseur : resend | brevo | sendgrid | webhook | console
EMAIL_PROVIDER="resend"
EMAIL_API_KEY="votre-cle-api"
EMAIL_FROM="no-reply@votre-domaine.com"
EMAIL_FROM_NAME="AGRINEX"
EMAIL_REPLY_TO="support@votre-domaine.com"

# URL publique du site (sert à construire le lien de vérification)
APP_URL="https://votre-site.com"

# Durée de validité du lien (1 à 168 heures, 24 par défaut)
EMAIL_VERIFICATION_TTL_HOURS=24
```

- `resend` : API Resend (`https://api.resend.com/emails`)
- `brevo` : API Brevo (`https://api.brevo.com/v3/smtp/email`)
- `sendgrid` : API SendGrid (`https://api.sendgrid.com/v3/mail/send`)
- `webhook` : POST JSON vers `EMAIL_WEBHOOK_URL` (HTTPS public uniquement)
- `console` : mode développement, aucun email réel n'est envoyé ; le lien de vérification est affiché dans les logs et renvoyé à l'interface locale (`devUrl`)

## 2. Fichiers du module

| Fichier | Rôle |
| --- | --- |
| `config.ts` | Lecture des variables d'environnement (`EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM`, `APP_URL`, ...) |
| `providers.ts` | Appels HTTP aux API email (Resend, Brevo, SendGrid, webhook, console) |
| `templates.ts` | Modèles d'email de vérification en français, anglais et arabe |
| `index.ts` | Fonction `sendVerificationEmail()` utilisée par les routes d'authentification |

## 3. Routes branchées sur ce module

- `POST /api/auth/register` : crée le compte avec `email_verified = FALSE` et envoie l'email de vérification.
- `POST /api/auth/verify-email` : valide le jeton reçu dans le lien (`?verify-email=...`).
- `POST /api/auth/resend-verification` : renvoie un nouvel email (compte connecté, délai anti-spam de 60 s).

Les jetons sont stockés hachés (SHA-256) dans la table `email_verification_tokens` et expirent après `EMAIL_VERIFICATION_TTL_HOURS`.
