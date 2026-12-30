# Java, Spring, Quarkus, JPA

Lis `pom.xml` ou `build.gradle*` : `spring-boot` ou `quarkus` ? Prends le lanceur du projet, `./mvnw` ou `./gradlew`.

## Commun
- `record` pour une valeur, champs `final`, `Optional` en retour seulement, jamais en paramètre ni en champ.
- Injection par constructeur. `BigDecimal` pour l’argent, `Instant` ou `OffsetDateTime` pour les dates.
- Contrôleur mince, règle dans le service, accès dans le dépôt. N’expose pas une entité : un objet de sortie, sinon un champ secret ou une relation paresseuse part en JSON.
- `@Valid` sur l’entrée. Erreurs réunies : `@RestControllerAdvice` (Spring), `ExceptionMapper` ou `@ServerExceptionMapper` (Quarkus).
- `log.error("…", e)` avec l’exception en dernier ; pas de donnée personnelle dans le journal.
- `CompletableFuture` et `@Async` : donne un `Executor` borné. Une tâche `@Scheduled` longue bloque les suivantes sur le fil unique par défaut.

## Spring
- `@Transactional` sur la méthode publique du service. Appelée depuis la même classe, l’annotation ne fait rien. Par défaut, une exception vérifiée n’annule pas.
- `@Transactional(readOnly = true)` pour lire.
- Essais : `@WebMvcTest` et `@DataJpaTest` par tranche ; `@SpringBootTest` pour quelques parcours ; Testcontainers pour une vraie base ; Awaitility au lieu de `Thread.sleep`.

## Quarkus
- `@ApplicationScoped` par défaut ; `@Singleton` n’est pas enveloppé, ce qui prive de certaines interceptions.
- Aucun appel bloquant sur la boucle d’évènements : `@Blocking`, ou un client réactif.
- Un `Uni` relu deux fois refait le travail : `memoize()`.
- Panache : un seul style par module, entité active ou dépôt. Écriture dans une transaction.
- Image native : `@RegisterForReflection` avant d’écrire un `reflect-config.json`.
- MongoDB : client réactif sur un fil réactif, `ClientSession` pour une transaction sur plusieurs documents, codec déclaré pour un type maison.

## JPA
- Relations `LAZY`, puis `JOIN FETCH` ou `@EntityGraph` là où il faut. `EAGER` sur une collection cache des requêtes en cascade.
- `JOIN FETCH` d’une collection avec une pagination charge tout en mémoire : page d’identifiants, puis chargement.
- Requête qui modifie : `@Modifying` et `@Transactional`. Toute liste est paginée.
- `@Version` contre deux modifications simultanées.
- `open-in-view` à faux ; schéma géré par Flyway ou Liquibase, `ddl-auto: validate` en ligne.
- Voir les requêtes : `org.hibernate.SQL=DEBUG`, `org.hibernate.orm.jdbc.bind=TRACE`, sur ton poste seulement car les valeurs s’affichent.
- La taille du groupe de connexions se mesure, et la somme de toutes les instances reste sous la limite de la base.

## Build en panne
Première erreur d’abord. `./mvnw -q compile`, `./mvnw dependency:tree -Dincludes=groupe:artefact`, `./gradlew dependencyInsight --dependency nom`. Vérifie la version de Java, le générateur (Lombok avant MapStruct) et la plateforme de versions (BOM) avant de fixer une version à la main. Pas de `@SuppressWarnings` pour faire taire.
