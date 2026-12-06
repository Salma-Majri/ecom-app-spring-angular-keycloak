# Activité Pratique N°5 – Sécurité des systèmes distribués : OAuth2, OIDC, Keycloak

**Module :** Systèmes Distribués et DevOps 2026 –SDIA2
**Enseignant :** Mohamed YOUSSFI
**Auteur :** Majri Salma

## Partie 1 : Keycloak et tests avec Postman

### 1. Télécharger Keycloak 19

Télécharger la distribution de Keycloak 19 depuis le site officiel (https://www.keycloak.org/archive/downloads-19.0.0.html), puis la décompresser.

### 2. Démarrer Keycloak

Depuis le dossier de Keycloak :

```bash
# Windows
bin\kc.bat start-dev

# Linux / macOS
bin/kc.sh start-dev
```

Keycloak est ensuite accessible sur http://localhost:8080.

### 3. Créer un compte Admin

À la première connexion sur http://localhost:8080, créer le compte administrateur (nom d'utilisateur et mot de passe), puis se connecter à la console d'administration.

### 4. Créer un Realm

Dans **Manage realms**, créer un nouveau realm nommé `sdia-realme`. Il devient le realm courant (« Current realm »).

### 5. Créer un client à sécuriser

Dans **Clients > Create client** :

- Client type : `OpenID Connect`
- Client ID : `app-test`
- Activer **Client authentication** et **Direct access grants** (nécessaires pour les grants `password` et `client_credentials`, avec **Service accounts roles** pour ce dernier).

### 6. Créer des rôles

Dans **Clients > app-test > Roles**, deux rôles ont été créés : `ADMIN` et `USER`.

![Rôles du client app-test](screenshots/1.png)

### 7. Créer des utilisateurs

Dans **Users > Add user**, deux utilisateurs ont été créés (avec un mot de passe défini dans l'onglet Credentials) :

| Username | Email | Nom | Prénom |
|----------|-------|-----|--------|
| user1 | user1@gmail.com | Majri | Salma |
| user2 | user2@gmail.com | Oumidi | Ali |

![Liste des utilisateurs](screenshots/2.png)

### 8. Affecter les rôles aux utilisateurs

Dans **Users > (utilisateur) > Role mapping > Assign role**, filtrer par clients et affecter les rôles du client `app-test` aux utilisateurs (par exemple `USER` pour `user1`). Ce rôle apparaît ensuite dans le token (voir plus bas).

### 9. Tests avec Postman

Toutes les requêtes sont envoyées en `POST` sur :

```
http://localhost:8080/realms/sdia-realme/protocol/openid-connect/token
```

avec le body en `x-www-form-urlencoded`.

#### 9.1 Authentification avec mot de passe (`grant_type=password`)

| Clé | Valeur |
|-----|--------|
| grant_type | password |
| client_id | app-test |
| username | user1 |
| password | *(mot de passe de user1)* |

La réponse (`200 OK`) contient `access_token` (expiration : 300 s), `refresh_token` (expiration : 1800 s), `token_type: Bearer`, `session_state` et `scope: profile email`.

![Authentification avec mot de passe](screenshots/3.png)

#### 9.2 Analyse des JWT Access Token et Refresh Token

Le token est décodé sur https://jwt.io. Le payload de l'Access Token contient notamment :

- `exp` / `iat` : date d'expiration et d'émission
- `iss` : `http://localhost:8080/realms/sdia-realme` (émetteur)
- `azp` : `app-test` (client)
- `typ` : `Bearer`
- `realm_access.roles` : `default-roles-sdia-realme`, `offline_access`, `uma_authorization`
- `resource_access.app-test.roles` : `USER`
- `resource_access.account.roles` : `manage-account`, `manage-account-links`, `view-profile`
- `scope` : `profile email`
- `name`, `preferred_username`, `given_name`, `family_name`, `email` : informations de l'utilisateur (Salma Majri, user1)

Le Refresh Token est lui aussi un JWT (de type `Refresh`), avec une durée de vie plus longue.

![Analyse du JWT Access Token](screenshots/4.png)

#### 9.3 Authentification avec le Refresh Token (`grant_type=refresh_token`)

| Clé | Valeur |
|-----|--------|
| refresh_token | *(refresh token obtenu en 9.1)* |
| client_id | app-test |
| grant_type | refresh_token |

La réponse (`200 OK`) fournit un nouvel Access Token et un nouveau Refresh Token sans redemander le mot de passe.

![Authentification avec Refresh Token](screenshots/5.png)

#### 9.4 Authentification avec Client ID et Client Secret (`grant_type=client_credentials`)

| Clé | Valeur |
|-----|--------|
| client_id | app-test |
| grant_type | client_credentials |
| client_secret | *(secret du client, onglet Credentials)* |

La réponse (`200 OK`) contient un Access Token pour le compte de service du client (pas de refresh token : `refresh_expires_in: 0`).

![Authentification avec Client ID et Client Secret](screenshots/6.png)

