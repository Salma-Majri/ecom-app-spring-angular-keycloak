# Activité Pratique N°5 – Sécurité des systèmes distribués : OAuth2, OIDC, Keycloak

![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F?logo=springboot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring%20Security-OAuth2-6DB33F?logo=springsecurity&logoColor=white)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-OpenFeign-6DB33F?logo=spring&logoColor=white)
![Keycloak](https://img.shields.io/badge/Keycloak-19-4D4D4D?logo=keycloak&logoColor=white)
![OAuth2](https://img.shields.io/badge/OAuth2-OIDC-EB5424?logo=openid&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Bearer-000000?logo=jsonwebtokens&logoColor=white)
![H2](https://img.shields.io/badge/H2-Database-1021FF)
![Postman](https://img.shields.io/badge/Postman-API%20tests-FF6C37?logo=postman&logoColor=white)

**Module :** Systèmes Distribués et DevOps 2026 – GLSID3 / IIBDCC3 / SDIA2
**Enseignant :** Mohamed YOUSSFI
**Auteur :** Salma Majri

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

#### 9.5 Changer les paramètres des tokens

Dans la console Keycloak :

- **Realm settings > Tokens** : `Access Token Lifespan`, `SSO Session Idle` / `SSO Session Max` (durée du Refresh Token), etc.
- **Clients > app-test > Advanced > Advanced settings** : `Access Token Lifespan` propre au client.

Après modification, refaire l'authentification et vérifier la nouvelle valeur de `expires_in` / `refresh_expires_in`.

## Partie 2 : Sécurisation des micro-services (Resource Servers)

### `inventory-service` (Port `8087`)

- Implémentation du service ressource pour gérer les produits.
- Configuration de la sécurité OAuth2 Resource Server (`spring-boot-starter-oauth2-resource-server`).
- Implémentation du composant `JwtAuthConverter` pour mapper les rôles Keycloak en autorités Spring Security (`ROLE_USER`).
- Sécurisation des endpoints avec `@PreAuthorize("hasRole('USER')")` et tests de validation via Postman (`401`, `403`, `200`).

**Test avec un token valide : `200 OK`** (`GET http://localhost:8087/api/products` avec un Bearer Token)

![inventory-service : 200 OK](screenshots/7.png)

**Test avec un token invalide : `401 Unauthorized`**

![inventory-service : 401 Unauthorized](screenshots/8.png)

### `order-service` (Port `8088`)

- Création des entités JPA (`Order`, `ProductItem`) et de l'énumération `OrderStatus`.
- Création du repository (`OrderRepository`) pour la gestion des commandes en base H2.
- Implémentation du client Spring Cloud OpenFeign (`InventoryRestClient`) pour permettre à l'`order-service` d'aller chercher les informations des produits depuis l'`inventory-service`.
- Configuration d'un `RequestInterceptor` (via `SecurityContextHolder` et `JwtAuthenticationToken`) pour propager automatiquement le jeton JWT de l'utilisateur connecté lors des appels sortants OpenFeign.
- Création du contrôleur REST (`OrderRestController`) et validation complète de la communication inter-services dans Postman avec un statut `200 OK`.

**Test : `GET http://localhost:8088/api/orders/CMD01` → `200 OK`**

![order-service : 200 OK](screenshots/9.png)

**Test avec un token invalide ou expiré : `401 Unauthorized`** (`GET http://localhost:8088/api/orders/CMD01`)

![order-service : 401 Unauthorized](screenshots/10.png)

## Partie 3 : Application front Angular sécurisée avec Keycloak

Une application Angular (`angular-front-app`, port `4200`) consomme les deux micro-services en s'authentifiant auprès de Keycloak avec le client public `front-client` du realm `sdia-realme`.

- Intégration de `keycloak-angular` (`provideKeycloak`) avec `onLoad: 'login-required'` : l'utilisateur est redirigé vers Keycloak s'il n'est pas connecté.
- Ajout automatique du jeton `Bearer` aux requêtes vers `inventory-service` (`8087`) et `order-service` (`8088`) via `includeBearerTokenInterceptor`.
- Affichage du nom de l'utilisateur connecté (`user1`) dans la barre de navigation, avec un menu de déconnexion.
- Pages **Produits** (catalogue de l'`inventory-service`) et **Commandes** (historique de l'`order-service`).
- Configuration du client `front-client` dans Keycloak : client public (Client authentication désactivé), Standard flow activé, `Valid redirect URIs` et `Web origins` pointant vers `http://localhost:4200`.

### Page de connexion Keycloak

![Connexion Keycloak](screenshots/11.png)

### Catalogue des produits (`inventory-service`)

![Catalogue des produits](screenshots/12.png)

### Historique des commandes et déconnexion (`order-service`)

![Historique des commandes](screenshots/13.png)