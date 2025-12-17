# Application de Gestion des Congés en France

Application Fullstack permettant aux employés d'une entreprise d'effectuer leur demande de congés en toute transparence sans trop de procédure administrative. Projet réalisé à titre personnel.

##  Stack Technique

Backend (API) :
* Java (Spring Boot)
* Spring Data JPA (Hibernate)
* Base de données : Postgresql

Frontend (Interface) :
* Angular
* TypeScript
* Angular Material

##  Installation et Lancement

Pour tester le projet en local, suivez ces étapes :

### 1. Lancer le Backend (API)
* Ouvrez le dossier `conges` qui représente le back-end dans IntelliJ IDEA.
* Assurez-vous que votre base de données est bien créé et lancée dans (Postgresql).
* Lancez l'application via la classe `CongesApplication` (port par défaut : 8080).

Vous ppuvez tester les différents endpoints via Postman

### 2. Lancer le Frontend (Client)
Dans un terminal, placez-vous dans le dossier frontend :
```bash
cd leave-management-front
npm install
ng serve -o

