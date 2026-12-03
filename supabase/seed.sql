-- Généré par scripts/migrate-legacy.mjs — ne pas éditer à la main.
-- Source : bertin_dev_db.sql — 2026-12-02T14:30:01.121Z
begin;
insert into public.post_categories (id, name, slug) overriding system value values
  (1, 'Astuces Web/Mobile', 'astuces-web-mobile'),
  (2, 'Astuces Windows', 'astuces-windows'),
  (3, 'Découvertes', 'decouvertes'),
  (5, 'A Propos du Site Web', 'a-propos-du-site-web');

insert into public.posts (id, slug, title, excerpt, content, cover_path, keywords, category_id, published, published_at, created_at) overriding system value values
  (1, 'bienvenue-sur-mon-site-personnel', 'Bienvenue sur mon site personnel', 'Le First article de ce blog est là. Il résume en quelques mots la création du site en quelques chiffres clés. En effet, ça y est, j''ai mon site personnel, qui me plait, que je trouve beau, et avec un blog façonné par…', 'Le First article de ce blog est là. Il résume en quelques mots la création du site en quelques chiffres clés. En effet, ça y est, j''ai mon site personnel, qui me plait, que je trouve beau, et avec un blog façonné par mes soins. Il vous déstabilisera peut-être mais il a été pensé et réfléchi de longues heures, vous en saurez plus à son sujet dans un futur article à paraître. Dans ce site, il est question pour moi d''exposer au grand public mes compétences, mes expériences et surtout toutes mes réalisations.
Note : Je vous conseille d''avoir vu toutes les pages de ce site (notamment la page Portfolio) avant de lire cet article.

En chiffres

Des lignes de code
Ce projet, bien que banal, est colossal. Quoi de mieux que de compter une à une les lignes de code pour s''en rendre compte ? Aller, voici un petit résumé de ce qui fait tourner le site.
- 592 750 lignes de PHP
- 15 268 lignes de CSS
- 5 056 lignes de HTML
- 2 323 lignes de JSON
- 4 581 lignes de JavaScript
- 30 Tables SQL avec MySQL
Des library .
- 1 JQuery (JavaScript)
- 1 Bootstrap de Twitter (CSS, JavaScript)
- 1 Wow (JavaScript)
- 1 Jssor.slider (JavaScript)
- 1 Mustache (JavaScript)
- 1 mdb (JavaScript)
- 1 WysiBB (JavaScript)
- 1 jbbcode (PHP)
- 1 html2pdf (HTML/PHP)
- 1 phpMailer (PHP)
- 1 geoIP (PHP)

Des APIs.
- 1 Twitter
- 1 Facebook
- 1 LinkedIn
- 1 Google MAP et Agenda
Soit la coquette somme d''environ 25 630 lignes, 11 bibliothèques, 4 APIs pour faire tourner la moulinette. C''est assez énorme, notamment parce que le système est prévu pour évoluer dans un futur proche ou lointain. Il est par exemple possible d''avoir plusieurs auteurs pour un même article, et chaque article est versionné à chaque enregistrement.

Heures supplémentaires
Une bonne dose de code fait à la main, ce qui signifie un sacré paquet de temps, car les lignes ne s''inventent pas, il faut y réfléchir avant même de les écrire. En résumé, ça donne :
6 mois de conception et développement et déploiement (entrecoupés d''autres projets freelance, des travaux en entreprise - et non à temps plein)
~15h pour la page d''accueil1h pour imaginer la page sur papier
~10h pour procéder à l''intégration HTML/CSS de la maquette
+**∞**h pour le blog - c''est incalculable  (la plus complexe)
~30h pour la page Compétencesï»¿ï»¿
Quelques heures encore pour réaliser les pages *Portfolio*, *Culture* et *Contact*
Le mécanisme qui permet la navigation sans rechargement de page m''a coûté un grand nombre d''heures également, notamment côté serveur (pour plus de détails, rendez-vous prochainement dans la série d''articles qui parlera du développement du site)
Responsive design, c''est également inquantifiable car parfois fait au fur et à mesure, mais en gros il y a 20 jours à fond dessus (donc pas loin de 80h au total je pense) pour rendre compatible toutes les pages sur tous les supports
Au final, ça n''est pas si énorme, mais il y a plein d''heures passées par ci par là dont je n''ai même plus le souvenir, ayant été en Entreprise ou ayant travaillé sur d''autres projets en parallèle, ça n''est pas évident.

Le site m''aura pris un sacré paquet de temps, mais on est jamais plus exigeant que pour soi-même. J''entends par là que quand on est son propre client, il faut savoir s''arrêter tout en ayant quelque chose de satisfaisant. C''est d''ailleurs pour cela que j''ai lancé un décompte début janvier qui fixait une date de sortie, visible de tous, et qui m''imposait donc de m''arrêter pour être prêt à une certaine date. Cette date, c''est aujourd''hui.
Dès aujourd''hui, une suite d''articles *Histoire d''un site*va paraître sur le blog pour expliquer la réalisation de chaque étape du site. Certaines feront l''objet de tutoriels vidéo que je publierais
Si vous avez aimé le site, de part son originalité, ou juste parce qu''il vous plait, n''hésitez pas à partager le lien autour de vous. Merci', 'blog/c77012b26aaa55a572db5a53bb58deee.jpg', array['bienvenue', 'création', 'en chiffre', 'heures supplémentaires']::text[], 5, true, '2019-07-06T07:43:28.492Z', '2019-07-06T07:43:28.492Z'),
  (2, 'la-page-d-accueil', 'La page d''accueil', 'S''il y a bien une chose qu''il serait dommage de ne pas avoir en tant que développeur, c''est bien un site internet. Son propre site. Certains n''y voient pas d''intérêt, mais il permet entre autres de proposer une…', 'S''il y a bien une chose qu''il serait dommage de ne pas avoir en tant que développeur, c''est bien un site internet. Son propre site. Certains n''y voient pas d''intérêt, mais il permet entre autres de proposer une démonstration technique de son savoir faire. Il peut permettre également de s''y exprimer, via un blog, par exemple. Cet article est le premier d''une série et va parler plus en détail de la conception et de la réalisation des pages de ce site.
ï»¿![](img/blog_img/schema_conceptuel.jpg)ï»¿**ï»¿L''ébauche de la page d''accueil, sur papier, car c''est là que tout commence**Ça n''était qu''une ébauche mais c''était le début de 6 mois de développement en discontinu (j''ai travaillé sur d''autre projets en parallèle, ce qui m''a pas mal ralenti). Chaque page a ainsi fait l''objet d''une réflexion plus ou moins intense allant de quelques minutes à quelques heures.
Au niveau de l''expérience utilisateur, je voulais quelque chose de fluide. C''est beaucoup plus "classe" et agréable à l’œil et pour le moral.
Si vous êtes prêt à lire cette longue épopée, vous pouvez y aller. Prévoyez un verre d''eau et un cachet d''Efferalgant, ça risque de faire mal.

**La page d''accueil : le ton du site**
S''il y a bien une page à soigner, c''est la page d''accueil. C''est celle qui donne, tout de suite, le ton du site, la première impression.
À mon sens, un site se doit de nous ressembler, de retranscrire ce que l''on est. J''avais besoin de montrer ce que je fais (mes travaux) et ce que j''écris sur mon blog à la fois. Pour ça, plusieurs solutions : on peut faire en sorte que la page d''accueil soit la page 1 du blog... pas très sexy ; on peut également tout de suite être sur le portfolio, mais c''est un peu la même chose. J''ai préféré avoir une vraie page d''accueil qui montre en résumé ce que l''on peut trouver sur le site, sans qu''il ait 50 liens.
**Réalisation graphique**
Lorsque j''ai dessiné la page, je n''ai pas du tout réfléchis à la façon de coder. Etant un développeur, et comme beaucoup d''autres, je développe sur fond sombre, car c''est beaucoup plus reposant pour les yeux. Comme je voulais conserver une cohérence entre le blog (là où il y a le plus à lire) et le reste du site, j''ai donc opté pour un fond gris foncé.

**Réalisation technique**
Vouloir voir ce que ça allait donner réellement dans un navigateur, j''ai intégré ma maquette. Je souhaitais, dès le départ avoir un site léger à charger, j''ai donc tenté d''en faire un maximum en CSS (langage de description pour mettre en forme une page web).
Vouloir coder tout ça m''a imposé de ne pas supporter, dès le départ, le navigateur anciens (Internet Explorer 6). L''avantage est que la page est plus légère. Néanmoins, je voulais quelque chose de dynamique. J''ai fais quelques essais non concluants en intégrant des animations en fond, mais c''était bien trop lourd pour le navigateur qui a fait planté l''ordi de certains de mes amis testeurs (que je remercie au passage s''ils lisent cet article).
Du fait que je ne m''imposais plus le support des navigateurs anciens, je pouvais me permettre d''utiliser des techniques récentes qui permettent par exemple, la rotation des éléments ou encore l''animation de ceux ci. C''est d''ailleurs en CSS qu''est réalisée l''animation de chargement. J''ai voulu expérimenter les animations CSS et j''ai été séduit par la fluidité et le rendu de cette petite animation, elle est donc restée là. Il ne restait plus qu''à l''afficher / masquer en JavaScript et le tour était joué.', 'blog/56954d07abba3bc14f4a42e0c719bcd2.jpg', array['page d'' accueil', 'réalisations graphique', 'réalisations techniques']::text[], 5, true, '2019-07-06T22:54:06.286Z', '2019-07-06T22:54:06.286Z'),
  (3, 'le-blog', 'Le Blog', 'Avoir un site personnel, c''est beau. Pouvoir s''y exprimer, c''est mieux. Une des choses que je souhaitais avoir sur mon site, était tout simplement un blog."Tout simplement" parce qu''on en voit partout, bien souvent…', 'Avoir un site personnel, c''est beau. Pouvoir s''y exprimer, c''est mieux. Une des choses que je souhaitais avoir sur mon site, était tout simplement un blog."Tout simplement" parce qu''on en voit partout, bien souvent propulsés par des moteurs *clé en main* tels que WordPress pour n''en citer qu''un. N''étant pas fan des choses préconçues, j''ai souhaité développer mon propre moteur de blog, car il me fallait une administration cohérente, modulable et évolutive.
Note : J''ai pensé aux éventuels lecteurs qui ne sont pas du milieu mais qui s''intéresseraient tout de même au processus de création du site. Tout est donc expliqué de la façon la plus claire possible. Un tag vous indiquera de passer au paragraphe suivant, vous évitant ainsi un malaise sur un combo de terme technique incompréhensibles.

**l''entrée en scène**
Pourquoi faire son propre système plutôt que de prendre WordPress et de lui greffer ce qu''il me manque ? Eh bien, parce que je préfère coder la chose en question moi-même, ainsi je connais le code et je ne cherche pas quand je veux changer quelque chose.

**Visuellement, qu''est-ce que ça donne ?**

Pour le blog, tout comme pour la page d''accueil, je voulais quelque chose qui me ressemble, et donc, qui ne ressemble pas aux autres. La disposition peut choquer ou perturber à première vue, mais elle est réfléchie pour être ergonomique sur tous les support (ordinateur, mais aussi smartphone, tablette ou télévision) tout en occupant tout l''espace disponible sur l''écran. Quelle utilité d''avoir un grand écran si c''est pour afficher une page au milieu, en tout petit ? Le texte, c''est à dire le vrai contenu, est donc concentré à gauche, sur une largeur ne dépassant pas (en théorie) les 80 caractères par ligne, ce qui est la largeur conseillée pour lire aisément avec le moins de fatigue. L''image est à droite sur les écrans les plus grands, car si elle était sous le titre, ça ne prenait pas toute la largeur.
Lorsque l''on lis un article, on peut également y voir les commentaires, sous l''image à droite. Ainsi on peut lire l''article à gauche et les commentaires en rapport à droite, sans devoir aller tout en bas de la page pour voir les premiers commentaires. Pour l''aspect technique, j''y reviendrais plus tard.

**Concrètement, ce qu''il y a sous le capot**
Ce sont ici plusieurs milliers de lignes, en prévision d''une future éventuelle évolution du site, qui font fonctionner ce blog. Il faut toujours voir plus loin. Par exemple, ce blog est prévu pour pouvoir poster des articles avec plusieurs auteurs. Il y a également un système de versions basique (un peu comme Git et SVN en beaucoup plus simple), pratique quand on édite de longs articles et que l''on a modifié des choses qu''il ne fallait pas :) Le système n''est en fait pas un blog, mais un *bundle*rédactionnel générique qui peut servir à tout : faire des pages, un blog, un devblog, le tout en parallèle avec un flux RSS à chaque fois si on le veut.
La partie la plus compliquée du blog a en fait été la recherche... ce petit champ anodin dans la barre à droite. Ça n''est pas vraiment la recherche en elle même qui a posé problème, mais les moyens techniques nécessaires pour que cela fonctionne de façon efficace et correcte.

**Les Commentaires**
Que serait un blog sans commentaires ? Un lieu d''échange à une seule direction ? Ça n''est plus vraiment de l''échange. Mais je me suis fait la réflexion suivante au moment de développer les commentaires : on ne commente pas forcément qu''un article de blog, on peut commenter n''importe quel contenu. C''est pour cela que les commentaires sont en fait un module complètement indépendant. J''ai donc un système de fils de commentaires, chaque fil ayant son identifiant, et j''affiche un flux de commentaires en fonction de son identifiant.
![](img/blog_img/commentaires.jpg)ï»¿
**Design des commentaires**
Je n''ai pas poussé bien loin l''apparence en elle-même. Les réponses ne sont pas indentées pour que ce ne soit pas trop le bazar avec le responsive. Les choses qui on été travaillées sont la dynamique du système et notamment la possibilité de poster et répondre en asynchrone (sans rechargement de page et sans bloquer la navigation de façon générale), à l''image du reste du site. A part qu''ici, le module étant séparé, seule la zone de commentaires est rechargée et non toute la page. On arrive donc à un jeu de poupées russes, puisque le site lui-même est dynamique ce qui donne : Redaction (Blog) > Article > Commentaire, le tout étant imbriqué et rechargé indépendamment au moment voulu.

**Des commentaires oui, mais combien ?**
Le seul bémol a été d''afficher le nombre de commentaires. J''ai dû passer par une manipulation coté blog, en marge du système en lui-même, pour lier les deux modules.
Vous en savez maintenant un peu plus sur ce blog. N''hésitez pas à poser vos questions en commentaire et à partager l''article si vous l''avez trouvé intéressant.', 'blog/c512eab6fbeeec3eedc9d3d2afc3c38b.jpg', array['entrée en scène', 'visuellement', 'conrètement', 'commentaires', 'design']::text[], 5, true, '2019-07-07T06:54:59.875Z', '2019-07-07T06:54:59.875Z'),
  (4, 'le-portfolio', 'Le Portfolio', 'Aujourd''hui je vous propose de découvrir comment a été pensé le portfolio. Tout d''abord, un portfolio ou portefolio pour les puristes est un endroit où l''on présente les projets que l''on a réalisé, le fruit de son…', 'Aujourd''hui je vous propose de découvrir comment a été pensé le portfolio. Tout d''abord, un portfolio (ou portefolio pour les puristes) est un endroit où l''on présente les projets que l''on a réalisé, le fruit de son travail. C''est un très bon moyen de se vendre à ses futurs clients / employeurs. Mais ce qui fait la différence, c''est aussi la façon dont on présente notre travail. Est-ce que l''on fait une liste à puce avec un lien vers chaque site ? Ou est-ce que l''on travail aussi notre site pour mettre en avant ce que l''on a produit ? Dans mon cas j''ai voulu réellement mettre en avant ce que j''ai produit, j''ai donc opté pour un grand visuel, et quelques informations qui me semblent essentielles, notamment les outils/frameworks utilisés et le type de la réalisation (intégration, server-side, etc).

**Un portfolio dynamique**
Comme le reste du site : aucun rechargement de page. J''ai donc souhaité quelque chose de fluide pour la navigation entre les projets.
j''ai intégré un système de chargement automatique pendant le scroll. Données provenant de la base de données.

**Organisation visuelle**
Chaque projet se voit garni de plusieurs captures d''écran, d''une description, d''un listage des fonctionnalités et des caractéristiques.
Ainsi, le défilement (scroll), qui habituellement fait glisser la page à la verticale, fait ici passer d''un projet à un autre, le tout avec de jolis transitions.
Les transitions ne sont pas effectuées en CSS mais en JQuery pour jouir de l’accélération matérielle qui permet une plus grande fluidité sur les machines qui le permettent.

**Comment cela fonctionne-t-il ?**
Chaque projet est accessible à partir d''une URL donnée, histoire que ce soit fonctionnel sans JavaScript et aussi pour les moteurs de recherche. Mais, la dynamique de la page étant assez simple (scroll = changement de projet), effectuer une requête pour récupérer les informations de chaque projet. De ce fait, j''ai profité de la souplesse du HTML5 en utilisant les data-* pour indiquer les informations de chaque projet sur sa miniature de la *timeline*. À partir de là, lorsque la page charge, je vais lire les informations dans ces data-* et je génère les panneaux des projets adjacents. Au final, on a donc un unique chargement de page, et tout est fait côté client pour voir les autres projets. Cette technique permet également de ne pas charger les images lourdes des projets non visibles et ainsi d''optimiser la vitesse de chargement de la page.

**Un portfolio responsive**

![](img/blog_img/portfolio.jpg)ï»¿

Un des soucis a été d''adapter cette idée aux supports ayant des écrans plus petits. J''ai dû abandonner l''idée de l''effet 3D sur ceux-ci. En effet, d''une part parce que ça ne rentre pas dans l''écran, mais d''autre part parce que ces appareils n''ont pas une accélération GPU aussi puissante qu''un ordinateur classique. Je suis donc passé sur quelque chose de beaucoup plus plat, tout en gardant l''idée de la *timeline* mais en la mettant à la verticale.
Maintenant que vous en savez un peu plus sur cette page, vous la verrez désormais sous un autre œil. N''hésitez pas à aller la revoir et à regarder le code source (Ctrl + U ou via l''inspecteur de code F12) pour peut-être mieux comprendre le mécanisme. Les codes JavaScript et  CSS ne sont pas *obfusqués*, comme j''ai pu le lire sur Twitter, mais *optimisés* et donc compressés le tout en un seul fichier. Il vous est tout à fait possible de les voir de façon décompressés en passant par le processus inverse à la compression.', 'blog/44d3e198525ed669634d85f1f4c01ea0.jpg', array['portfolio', 'organisation visuelle', 'responsive']::text[], 5, true, '2019-07-07T09:42:37.097Z', '2019-07-07T09:42:37.097Z'),
  (5, 'competences', 'Compétences', 'Un des buts du site est d''y exposer mes compétences, à la manière d''un CV, mais de façon beaucoup plus simple. Comme d''habitude, rien de tel qu''un crayon et une feuille de papier pour organiser ses idées. J''ai donc…', 'Un des buts du site est d''y exposer mes compétences, à la manière d''un CV, mais de façon beaucoup plus simple.
Comme d''habitude, rien de tel qu''un crayon et une feuille de papier pour organiser ses idées. J''ai donc listé toutes mes compétences, les années d''expériences dans ces compétences, leur logo et enfin les outils que j''utilise.', 'blog/3d47aa4fd3ea165dbd78316cc3243eaf.jpg', array['compétences', 'outils utilisés', 'langage', 'ide']::text[], 5, true, '2019-07-07T10:50:05.663Z', '2019-07-07T10:50:05.663Z'),
  (6, 'contact-culture-a-propos', 'Contact, Culture & a propos', 'Contact Sur cette page, on peut y voir : un formulaire de contact, une suite de liens, mes derniers tweet, une carte localisant mon repère. Le formulaire de contact est tout simplement un formulaire qui va aller…', '**Contact**
Sur cette page, on peut y voir : un formulaire de contact, une suite de liens, mes derniers tweet, une carte localisant mon repère. Le formulaire de contact est tout simplement un formulaire qui va aller enregistrer les messages dans ma base de données et qui seront lisibles depuis l''admin, histoire qu''on me flood pas ma boite de courriels.
Pour mes derniers tweet, il est issu du cache généré par la page d''accueil. Cela évite d''aller rechercher le tweet sur Twitter à chaque chargement de page, et je suppose que les visiteurs passent par l''accueil avant d''aller sur la page contact. Si jamais le cache mémoire de 1h expire, alors c''est le cache fichier qui prends le relais car il est lui de durée infinie pour palier à une éventuelle indisponibilité de l''API de Twitter. Il est à noter que l''API de Twitter est passée de la version 1.0 à la 1.1 il y a peu, je vous invite à voir le tuto de Grafikart pour comprendre le fonctionnement de OAuth 2 et ainsi récupérer vos Tweets, car l''ancienne API a été désactivée.
la carte est une API de GOOGLE Map que j''ai utilisé afin de pouvoir localiser via le GPS mon repère.

![](img/blog_img/localisation.jpg)ï»¿

Pour la petite astuce des tooltip au survol, sans JavaScript j''ai utilisé un petit code libre nommé hint qui est vraiment pratique. Il vous permet de faire des infobulles (tooltips) simplement en ajoutant un ou deux data-element à l''élément concerné qui affichera alors vos quelques mots au survol de celui-ci. Avantages : pas de JavaScript, léger. Inconvénients : ne fonctionne pas les anciens navigateurs.

**Culture**
Dans cette rubrique il est question pour moi de parler de mes préférences musicales, les séries TV et émissions préférés.  bref...ici je dévoile tout ce qui me plait dans les activités extra-professionnelles.
A chaque click sur une rubrique favoris, vous avec une bulle de notification qui apparaît afin de vous informer de la série, émission, sport ou jeu que je jous actuellement et a quel niveau je me situe.

ï»¿![](img/blog_img/culture.jpg)ï»¿

**A Propos**
pour finir, A ce niveau, il s''agit de la partie qui traite exclusivement de mon sujet personnel c-à-d qui parle de moi et de mon parcours professionnel.
En effet, je commence par mon organigramme professionnel qui relate les étapes de mon parcours pro de manière graphique. Alors pour réaliser ce petit schéma qui ressemble nettement à de l''héritage, pas besoin d''une très grande technologie, n y d''utiliser du JavaScript.
J''ai utilisé les listes à puce de HTML et j''ai organisé la liaison entre les éléments avec du CSS. Un peu plus bas, je met en exergue tout ce qui à contribué à faire de moi un geek de l''informatique depuis l''âge de 17 ans.

![](img/blog_img/organigramme.jpg)ï»¿

Voilà pour les quelques pages beaucoup plus légères que les autres mais qui méritaient un petit article.', 'blog/ce2e890367eaf43324ae35c1460c31d5.jpg', array['contact', 'culture', 'apropos']::text[], 5, true, '2019-07-07T12:12:47.611Z', '2019-07-07T12:12:47.611Z'),
  (7, 'compiler-et-executer-une-application-android-studio-par-wifi', 'compiler et exécuter une application android studio par wifi.', 'ASTUCEANDROID Si vous êtes développeur Android et avez marre de toujours brancher votre téléphone à votre PC pour compiler vos applications que vous concevez alors pas de panique voici une petite astuce pour pouvoir…', '**ASTUCE****ANDROID**
Si vous êtes développeur Android et avez marre de toujours brancher votre téléphone à votre PC pour compiler vos applications que vous concevez alors pas de panique voici une petite astuce pour pouvoir le faire même en l''absence de votre cordon Android.

1-Mettez votre PC sur le même réseau wifi que votre téléphone.
2-Vérifiez que votre téléphone est en mode développeur.
3-Activez le débogage.
4-Vérifiez l''adresse IP de votre téléphone et le port dans les paramètres.
5-Brancher votre téléphone à votre PC. la première fois que vous éffectuer l''action cette opération est obligatoire.
6-Recherchez le chemin ou votre sdk android est installé
7-une fois dans le dossier platform-tools appuyer simultanément sur les touches clavier CTRL + ENTREE
8-Après apparution de l''Invite de commande avec le chemin du dossier ou vous êtes.
9-Inserez cette commande: adb connect votre_adresse_ip:votre_port
10-Appuyez sur la touche entrée et retourner dans Android studio puis lancer l''exécution
11-FIN', 'blog/chemin.png', array['compiler', 'executer', 'android', 'wifi']::text[], 1, true, '2019-08-01T09:18:04.090Z', '2019-08-01T09:18:04.090Z');

insert into public.comments (id, post_id, author_name, content, status, is_admin_reply, created_at) overriding system value values
  (1, 7, 'Bertin M.', 'je viens même d''avoir une astuce que je partagerai avec vous d''ici la fin de la semaine', 'approved', false, '2020-02-27T17:07:41.000Z'),
  (2, 6, 'Ngambou K.', 'bonjour c''est une tres belle innitiative, comment faire pour rencontrer en paersonne?', 'approved', false, '2020-03-13T10:54:21.000Z');

insert into public.projects (id, slug, title, kind, platform, started_on, company, client_type, activity, city, position, department, description, features, languages, frameworks, tools, ide, dbms, analysis_method, architecture, deployment, size_mb, url, source_url, published, created_at) overriding system value values
  (2, 'mini-lecteur-audio-moi-meme', 'Mini Lecteur Audio', 'freelance', 'mobile', '2014-04-01', 'moi même', 'Particulier', 'Recherche Etudiant', 'Douala', null, null, 'Pendant que j''étais encore au lycée, j''aimais régulièrement écouter de la musique. D''où il m''est venue l''idée de mettre sur pied mon propre mini leur audio qui a pour faculté: l''ajout d''une musique dans le lecteur, possibilité de quitter l''application, une barre de progression temps réel de l''évolution musicale, lecture musicale, avancer et reculer.

plutard j''ai développé la version Android du lecteur en question', array['Ajout des Musiques', 'Quitter l''Application', 'Barre de Progression', 'Lecture musicale', 'temps de lecture']::text[], 'C, Java SE, XML', 'APIWIN32', 'Inno Setup', 'Code Block', null, null, 'un tièr', 'Windows et Android', 0.981, null, 'https://github.com/bertin-dev/version_Test_Lecteur_MP3_version_Android', true, '2019-06-27T00:00:42.000Z'),
  (3, 'site-web-vitrine-reseau-builders', 'Site web Vitrine', 'freelance', 'web', '2016-08-10', 'Réseau Builders', 'Particulier', 'Formation et Association', 'Douala', null, null, 'L''idée de création de ce site web vient de mon prof qui, me voyant un peu démarque des autres camarades, me confiat la tâche de mettre sur pied ce site. Ce qui m''avait value beaucoup de temps car c''étais la premier fois que je devais coder sur un vrai projet dans le web. Ce site vient du template boostrap de twitter complètement modifié et adapté selon le besoin. il permet d''enregistrer et authentifier les visiteurs, il est aussi responsif, adapté à tous formats de péripheriques. Dommage qu''on ai jamais mi ce site en ligne', array['Enregistrement', 'Authentification', 'Responsive Design']::text[], 'HTML/CSS, PHP', null, 'Template Boostrap', 'NotePad++', 'MySQL', null, null, 'Browser', 35.5, null, 'https://github.com/bertin-dev/version_Test_SiteWeb_Assbuilders', true, '2019-06-27T00:20:12.000Z'),
  (4, 'site-web-eglise-evangelique-cite-des-rois', 'Site web', 'freelance', 'web', '2017-03-10', 'Eglise Evangelique cite des rois', 'Eglise', 'Etude Biblique', 'Douala', null, null, 'l''Idée de création de ce site web vient d''un client qui voulait mettre sur pied un plate-forme web afin d''être visible sur la toile en temps réel ce qui devait lui être favorable dans ses activités. Pour ce faire, j''ai utilisé un CMS (Content Management System) avec un template Sydney et plusieurs plugins complémentaires.', array['Responsive design', 'appel video youtube', 'géolocalisation', 'plugin de gestion des contacts']::text[], 'HTML/CSS, Js, PHP', 'Wordpress 4.8', 'navigateur', 'NotePad++', 'MySQL', null, 'MVC', 'Browser', 115, 'http://www.citesdesrois.com', 'https://github.com/bertin-dev/version_Test_Site_Web_Eglise', true, '2019-06-27T00:53:04.000Z'),
  (7, 'progiciel-gestion-integre-erp-paie-stock-et-utilisateurs-premier-medical', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs', 'freelance', 'windows', '2018-10-29', 'Premier Médical', 'Entreprise', 'Santé Plublique', 'Douala', null, null, 'L''idée de concevoir un ERP vient d''une Entreprise exerçant dans le domaine de la santé. En effet, cette dernière voyant ses activités ralentir à cause des tâches effectuées manuellement, voulu automatiser ses activités et avoir une visibilité globale de tous ses mouvements d''où mon intervention afin de leur apporter une solution à leur préocupation. Pour les détails de cette solution, aller au prochain onglet.', array['1)Gestion de la Paie', 'GESTION DES ABSENCES', 'ACOMPTE SUR SALAIRE', 'AVANCE SUR SALAIRES', 'CALCUL DU SALAIRE', 'CLOTURER UNE PERIODE MENSUELLE', 'CONGES PAYE', 'FICHE POINTAGE', 'GENERATION MENSUELLE DES SALAIRES', 'INTEGRATION CONGES TECHNIQUE DANS LA PAIE', 'PERIODE DE PAIE', 'PRISE EN CHARGE MEDICALE', 'RAPPEL SALAIRE', 'REMBOURSEMENT AVANCE SUR SALAIRE', 'SEMAINE DE POINTAGE', 'ETAT DE POINTAGE', 'ETAT DE PAIE', 'EDITION BULLLETIN DE PAIE', 'ETAT DU PERSONNEL', 'ETAT DES ABSENCES', 'ETAT PRISE EN CHARGES DU PERSONNEL', 'IMPORTATION DU PERSONEL', 'IMPORTATION CONGE TECHNIQUE', 'FICHE DU PERSONNEL', 'PARAMETRAGE DE LA PAIE', 'ENTITE', 'CHARGE PATRONALE', 'ELEMENTS DU SALAIRE', 'RETENUES SALARIALES', '2) Gestion du Stock', 'FICHE ARTICLES', 'INVENTAIRE', 'GENERATION CODE BARRE', 'ENTREE', 'SORTIE', 'RETOUR', 'AJUSTEMENT', 'PERTE', 'EDITION FACTURE PROFORMAT ET VENTE', 'ETAT DE STOCK', 'MOUVEMENT DE STOCK', 'RAPPORT INVENTAIRE', 'BORDEREAU LIVRAISON', 'ETAT DES ARTICLES', 'CHANGEMENT DE MOT DE PASSE', 'IMPORTATION DES ARTICLES', 'IMPORTATION DES QUANTITES D''ARTICLES', 'EXPORTATION VERS EXCEL']::text[], 'C#, SQL (Procédures stockés)', '.NET', 'Windform, DevExpress, Telerik Reporting', 'MS Visual studio 2015', 'SQL Server 2016', 'UML, Merise', 'MVC', 'Windows', 32.641, null, 'https://', true, '2019-06-27T02:27:56.000Z'),
  (8, 'logiciel-gestion-elevage-gic', 'Logiciel Gestion Elévage', 'freelance', 'windows', '2019-09-02', 'GIC', 'Particulier', 'Elévage', 'Yaoundé', null, null, 'Application encours de conception. Vous n''en saurez pas plus pour l''instant pour des raisons de confidentialité.', array['Encours de Traitement...']::text[], 'C#, SQL (Procédures stockés)', 'Syncfusion', 'Télérik reporting, DevExpress, Matérial Design', 'MS Visual Studio 2017', 'SQL Server 2016', 'UML, Merise', 'MVVM', 'UWP(Windows 10)', null, null, 'https://bertin-dev.visualstudio.com/_git/GesElevage', true, '2019-06-27T02:59:43.000Z'),
  (9, 'site-web-vitrine-info-mac', 'Site Web vitrine', 'entreprise', 'web', '2016-07-29', 'INFO-MAC', null, 'Fabrication et Commercialisation des Agendas', 'Douala', 'Informaticien stagiaire', 'Graphisme et Production', 'L''idée de créer un nouveau site web en remplacement de l''existant, elle venait du Directeur Marketing de l''entreprise. idée en opposition à celle du Directeur Géneral qui lui était plutôt retro. Etant recruté entant que stagiaire informaticien affecté au service de graphisme et production, mon collègue et moi avions développé cette plate-forme qui était plus attrayante et vivant avec des facilités dans l''interactivité. pour les détails de fonctionnalités, prochain onglet.', array['Site web Vitrine']::text[], 'HTML/CSS, Js, PHP', null, 'Template Bootstrap de Twitter', 'NotePad++', 'MySQL', 'Merise', 'MVC', 'Browser', 134, 'http:www.info-mac.fr', 'https://github.com/bertin-dev/version_Test_Site_Web_INFO_MAC', true, '2019-06-27T03:20:00.000Z'),
  (10, 'site-web-institut-salomon', 'Site Web', 'entreprise', 'web', '2017-06-05', 'INSTITUT SALOMON', null, 'Centre de Formation Prof', 'Douala', 'Responsable Formation et Planification', 'Direction', '-L''idée de concevoir un site web pour le centre de formation venait du fait que ce dernier avait besoin d''une visibilité grande échelle d''où mon entré en action. J''étais chargé de Concevoir et d''administrer le site web de l''Institut Salomon. Pour les détails des fonctionnalités, veuillez cliquer sur le prochain onglet.', array['Inscription et Authentification des Apprenants et enseignants.', 'Espace membre en fonction du statut.', 'Géolocalisation du centre de formation.', 'Modification et suppression du profil.', 'backend']::text[], 'HTML/CSS, Js, PHP', null, 'bootstrap', 'PHPSTORM 2017.1', 'MySQL', 'Merise', 'MVC', 'Browser', 29.7, 'http:www.the-builders.org/', 'https://github.com/bertin-dev/Version_Test_Site_Web_IS', true, '2019-06-27T03:42:29.000Z'),
  (11, 'logiciel-gestion-caisse-atidolf-nig-ltd', 'Logiciel Gestion Caisse', 'entreprise', 'windows', '2017-10-23', 'ATIDOLF NIG LTD', null, 'Bâtiments et Travaux Publics', 'Yaoundé', 'Analyste Programmeur', 'Direction Administrative', 'Etant employé plein temps dans cette entreprise, nous avions la charge de mettre en place plusieurs systèmes de gestion afin de solutionner les difficultés de l''entreprise d''où dans un premier temps nous avions lancé la Conception d''une Application de gestion de la Caisse Courante. Pour les fonctionnalités Veuillez cliquer sur l''onglet suivant.', array['Gestion des classes de la comptabilité OHADA', 'Section Analytique', 'Sous section analytique', 'Gestion N°Comptes et sous Comptes', 'Catégorisation des Bénéficiaires', 'Approvisionnement', 'Décaissement', 'Enregistrement des Bénéficiaires', 'Pièces justificatives', 'Etat des Caisses', 'Etat des Approvisionnements', 'Etat de décaissements.']::text[], 'C#, SQL (Procédures stockées)', '.NET, Windform', 'Télérik Reporting, DevExpress', 'Ms Visual studio 2012', 'SQL Server', 'Merise, UML', 'MVC', 'Windows', 10.6, null, 'https://bertin-dev.visualstudio.com/_git/GesCaisse', true, '2019-06-27T04:06:52.000Z'),
  (12, 'logiciel-gestion-carburant-atidolf-nig-ltd', 'Logiciel Gestion Carburant', 'entreprise', 'windows', '2018-06-11', 'ATIDOLF NIG LTD', null, 'Bâtiments et Travaux Publics', 'Yaoundé', 'Analyste Programmeur', 'Direction Administrative', 'Etant employé en plein temps dans cette entreprise, nous avions la charge de mettre en place plusieurs systèmes de gestion afin de solutionner les difficultés que rencontrait l''entreprise d''où dans un second temps nous avions lancé la Conception d''une Application de gestion du Carburant qui était utilisé dans l''entreprise. Pour les fonctionnalités Veuillez cliquer sur l''onglet suivant.', array['FOURNISSEUR', 'MAGASIN', 'SECTION ANALYTIQUE', 'UNITE', 'EMPLACEMENT MAGASIN', 'AJUSTEMENT GASOIL', 'BON DE COMMANDE', 'ENTREE GASOIL', 'TRANSFERT DE GASOIL', 'SORTIE ESSENCE', 'ENTREE ESSENCE']::text[], 'C#, SQL (Procédures stockées)', '.NET, Windforms', 'Télérik reporting', 'Ms Visual Studio 2012', 'SQL Server 2016', 'UML, MERISE', 'MVC', 'Windows', 15.7, null, 'https://bertin-dev.visualstudio.com/_git/GesCarburant', true, '2019-06-27T04:38:58.000Z'),
  (13, 'logiciel-gestion-rh-atidolf-nig-ltd', 'Logiciel Gestion RH', 'entreprise', 'windows', '2018-12-17', 'ATIDOLF NIG LTD', null, 'Bâtiments et Travaux Publics', 'Yaoundé', 'Analyste Programmeur', 'Direction Administrative', 'Après avoir pensé, analysé l''existant, nous avions la charge de mettre en place  plusieurs systèmes de gestion afin de solutionner les difficultés de l''entreprise d''où notre intervention. nous avions lancé la Conception d''une Application de gestion des ressources humaines respectant les standards (Droit du travail et convention collectives des BTP) au cameroun. Croyez-moi ce système d''information ne fut pas évident. Néanmoins nous y sommes parvenus. Pour les fonctionnalités Veuillez cliquer sur l''onglet suivant.', array['ARRET MALADIE', 'CONTRAT DE TRAVAIL', 'DOCUMENTS ADMINISTRATIFS', 'DOSSIER DISCIPLINAIRE', 'FICHE DU PERSONNEL', 'MISE EN CONGE TECHNIQUE', 'RETOUR CONGE TECHNIQUE', 'ENTITE', 'RETENUES SALARIALES', 'CHARGE PATRONALE', 'ELEMENTS DU SALAIRE', 'SERVICE', 'SEMAINE', 'ABSENCES', 'ACOMPTE SUR SALAIRE', 'AVANCE SUR SALAIRE', 'CALCUL DU SALAIRE', 'CLOTURER UNE PERIODE MENSUELLE', 'CONGES PAYE', 'FICHE POINTAGE', 'GENERATION MENSUELLE DES SALAIRES', 'INTEGRATION CONGE TECHNIQUE DANS LA PAIE', 'PERIODE DE PAIE', 'PRISE EN CHARGE MEDICALE', 'RAPPEL SALAIRE', 'REMBOURSEMENT AVANCE SUR SALAIRE', 'SEMAINE DE POINTAGE', 'ETAT DE POINTAGE JOURNALIER, HEBDOMADAIRE, MENSUEL', 'ETAT DE PAIE', 'EDITION BULLLETIN DE PAIE', 'ETAT DU PERSONNEL', 'ETAT DES ABSENCES', 'ETAT PRISE EN CHARGES DU PERSONNEL', 'IMPORTATION DU PERSONEL', 'IMPORTATION CONGE TECHNIQUE', 'EXPORTATION VERS EXCEL']::text[], 'C#, SQL (Procédures stockées)', '.NET, Windforms', 'Télérik reporting, DevExpress', 'Ms Visual studio 2012', 'SQL Server 2016', 'UML, MERISE', 'MVC', 'Windows', 33.6, null, 'https://bertin-dev.visualstudio.com/_git/GESRH_TEST', true, '2019-06-27T04:56:51.000Z'),
  (14, 'application-android-smopaye-sarl', 'Application Android', 'entreprise', 'mobile', '2019-08-31', 'SMOPAYE SARL', null, 'FINTECH', 'Yaoundé', 'Android Developer', 'service informatique', 'Etant employé en plein temps dans cette boîte qui travail exclusivement sur des solutions innovatrices, j''ai pour mission de participer d''une part au developpement du site web de l''entreprise avec le framework laravel de PHP, et d''autres part et d''ailleurs la raison de mon recrutement fut de développer des applications android qui communiquent avec des cartes de paiements de (contact et sans contact) et des serveurs distants via des APIs afin de pouvoir effectuer des transactions financières.
                                       Pour des raisons de confidentialités, pour le moment je ne saurais en dire plus car le logiciel n''est pas encore mis en production pour le grand public dans playstore.', array['la lecture, l’ecriture sur les cartes', 'bancaires sans contact de type NFC', 'Integration de la souscription', 'Telecollecte', 'Débit', 'Credit', 'Transfert de compte à compte', 'Revouveler Abonnement', 'Systeme de Notifications', 'Chat (Assistance en Ligne)', 'Recharge à partir des opérateurs de téléphonie via l’intégration de l’API Monetbil.', 'Etc...']::text[], 'Java Android, XML, Json', null, 'CardView, RecyclerView, ListView, etc..', 'Android Studio 3.5', 'SQLite, MySQL, Realtime database, Firebase', 'UML, MERISE', 'MVC', 'Smartphone, Tablette', null, 'https://play.google.com/store/apps/details?id=com.ezpass.smopaye_mobile&hl=fr', 'https://', true, '2019-07-17T03:33:57.000Z'),
  (15, 'application-web-bertin-dev-inc', 'Application Web', 'freelance', 'web', '2019-07-19', 'Bertin.dev, Inc.', 'Particulier', 'Génie Logiciel', 'Yaoundé', null, null, 'S''il y a bien une chose qu''il serait dommage de ne pas avoir en tant que développeur, c''est bien un site internet. Son propre site. Certains n''y voient pas d''intérêt, mais il permet entre autres de proposer une démonstration technique de son savoir faire, ses réalisations en terme de projets, ses compétences en forme de CV. Il peut permettre également de s''y exprimer, via un blog, par exemple ou encore gérer certains travaux à distance. En un Mot il permet de se faire vendre à  l''échelle Internationale', array['Système de génération dynamique des Dévis', 'Espace Membre en fonction du statut', 'Adaptation multi plateforme', 'Administration du BackOffice', 'Insertion d''une barre de chargement dynamique au démarrage et au scroll', 'Suivi de tous les mouvements en temps réel', 'Envoi d''emails instantané', 'Envoi d''emails avec Pièces jointes', 'Géolocalisation des visiteurs sur une carte google map', 'Système d''authentification Facebook, LinkedIn et Twitter via l''application web', 'système de partage de l''application dans les réseaux sociaux avec décompte', 'Système de remplissage du Tableau Dynamiquement', 'Calcul instantané des tarifs des différentes fonctionnalités choisis', 'Système de Liens URL dynamique', 'système d''animation des fenêtres', 'Compteur de visiteurs dynamique et Instantané', 'Système de Notifications avec image', 'Newsletter dynamique sans rafraîchissement', 'système de recherche instantané', 'Formulaire dynamique sans rafraîchissement', 'système de Chargement dynamique au fur à  mesure du scroll', 'Système de géolocalisation des visiteurs', 'Utilisation du SPA Dans le Blog', 'système de Commentaires et Réactions instantanées', 'Système de Loading en CSS', 'Système d''archivage des articles par catégorie et par date', 'Détection automatique des liens internes', 'Enregistrement avec Authentification par Email', 'Couche de Securité .htaccess et .htpasswd']::text[], 'HTML/CSS, JS, PHP, JQuery', 'Bootstap de Twitter, HTML2PDF, PHPMAILER', 'GIT, POSTMAN,Mustache, Timego, WOW, WYSIBB, COMPOSER, API, JBBCODE', 'PHPSTORM 2018.3.4', 'MySQL', 'UML, MERISE', 'MVC', 'Browser et Mobile', 230, 'https://www.bertin-mounok.com/', 'https://github.com/bertin-dev/AppWebPerso-v2.0', true, '2019-07-17T04:45:52.000Z');

insert into public.project_images (project_id, path, alt, sort_order) values
  (2, 'projects/a3a10507ec7941382d9a91ad8b39f838.png', 'Mini Lecteur Audio — capture 1', 0),
  (2, 'projects/90e4e7662187bc1ea6b0b0eb1ad06d95.png', 'Mini Lecteur Audio — capture 2', 1),
  (2, 'projects/dcdce8502b313da876eb5141c6bf05ef.png', 'Mini Lecteur Audio — capture 3', 2),
  (2, 'projects/192710a991c2fb1f984c3cec5515fd75.png', 'Mini Lecteur Audio — capture 4', 3),
  (2, 'projects/8e3f2295a6b41a98272c02e1535a7b10.png', 'Mini Lecteur Audio — capture 5', 4),
  (3, 'projects/9cd7ef8aad8015f2d253316302d0c9d4.jpg', 'Site web Vitrine — capture 1', 0),
  (3, 'projects/1c0d46dfd0ddc440cb634ed23bace8f2.jpg', 'Site web Vitrine — capture 2', 1),
  (3, 'projects/34c4dfedbeba74b707c88a5590b8f3c6.jpg', 'Site web Vitrine — capture 3', 2),
  (3, 'projects/e4b4ac34f72a7c04115ea52697dbfea3.jpg', 'Site web Vitrine — capture 4', 3),
  (3, 'projects/c1c8aca3d636807d888ee165387f0add.jpg', 'Site web Vitrine — capture 5', 4),
  (4, 'projects/246a1d3d9d589a4db2baaf76beca343e.jpg', 'Site web — capture 1', 0),
  (4, 'projects/29c5f7754daa8c347fd3df80c9f2305d.jpg', 'Site web — capture 2', 1),
  (4, 'projects/dd34c9cd650e2eae3e2a8cf0f3ea4391.jpg', 'Site web — capture 3', 2),
  (4, 'projects/8796be25eddeea4bb702bd9a0720372c.jpg', 'Site web — capture 4', 3),
  (4, 'projects/ea281d0e759b10a97051151db104c390.jpg', 'Site web — capture 5', 4),
  (4, 'projects/2289f98392f707fce614ea4ba056f0f3.jpg', 'Site web — capture 6', 5),
  (4, 'projects/22a1cad91b78e0e0fed081cf9aef22d4.jpg', 'Site web — capture 7', 6),
  (4, 'projects/5f3707057aa77c57bd66adf74ac023b8.jpg', 'Site web — capture 8', 7),
  (7, 'projects/eee778458850d19c245c5ffc328c14da.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 1', 0),
  (7, 'projects/f38291d2057c0c3a08fba8d4eb241bb6.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 2', 1),
  (7, 'projects/041a8b73c326caf56c92596c0aaee4e1.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 3', 2),
  (7, 'projects/47e6e57de447ae6e22ea5e8cc15db576.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 4', 3),
  (7, 'projects/954bacb0ef830a6b051e2f3e76c71fa6.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 5', 4),
  (7, 'projects/f1754cdbf2062c2c4c814b292b0f5d58.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 6', 5),
  (7, 'projects/9c15e39698462fa2e3c271f510fac7ea.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 7', 6),
  (7, 'projects/28a39b8804a35e9d5a7a4da5212d4c25.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 8', 7),
  (7, 'projects/d9e68700de0c0640f37b2fd23fc3877a.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 9', 8),
  (7, 'projects/98396dfaa0b9144c16c264f5bf270dfd.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 10', 9),
  (7, 'projects/c42f78f20175d677b794165c644b5e99.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 11', 10),
  (7, 'projects/568d413777c6fc669c93d869b0326892.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 12', 11),
  (7, 'projects/8bb03278ff9681324c74ba5bc6c6d400.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 13', 12),
  (7, 'projects/1dd2196d1c71e06d276c3646d509b57c.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 14', 13),
  (7, 'projects/9fcfd7ed9d38ee9a22c91a6d12520ea3.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 15', 14),
  (7, 'projects/2087839dc22148d4b331a8cfa7c5f1c1.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 16', 15),
  (7, 'projects/892e2568ddf0e20ac6a3b097c3de60fb.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 17', 16),
  (7, 'projects/bc425372585b10c8b62fe9b50280a75c.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 18', 17),
  (7, 'projects/7675b729f657d5b321f2b361a23b320d.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 19', 18),
  (7, 'projects/d5aaba5185340e074c9597f7b7a2a1ad.jpg', 'Progiciel Gestion Integre (ERP) Paie, Stock et Utilisateurs — capture 20', 19),
  (8, 'projects/b157040ff64b467d1d39c9802bd3bb83.jpg', 'Logiciel Gestion Elévage — capture 1', 0),
  (8, 'projects/e8b88b6f761edaae9366e021eb12c8af.jpg', 'Logiciel Gestion Elévage — capture 2', 1),
  (8, 'projects/195f6c95a7c25997b36c37a9acd5e95c.jpg', 'Logiciel Gestion Elévage — capture 3', 2),
  (8, 'projects/1b5357cf63820045ba2ab52166203d50.jpg', 'Logiciel Gestion Elévage — capture 4', 3),
  (8, 'projects/18ade1d0a6bf7f0b459a7118b9f752f2.jpg', 'Logiciel Gestion Elévage — capture 5', 4),
  (8, 'projects/8c43cd61bce952fea1fe7be110ce56b7.jpg', 'Logiciel Gestion Elévage — capture 6', 5),
  (8, 'projects/4a48a2cc30d2ac3e70e1c91b720a1a17.jpg', 'Logiciel Gestion Elévage — capture 7', 6),
  (9, 'projects/99292c127579e43f0af46fb641eb185a.jpg', 'Site Web vitrine — capture 1', 0),
  (9, 'projects/598372b25d74d36aa6b17f38834374c2.jpg', 'Site Web vitrine — capture 2', 1),
  (9, 'projects/d56121c385705b1216a80288ca26d145.jpg', 'Site Web vitrine — capture 3', 2),
  (9, 'projects/522dc7ca049558cbf0b3cdfac8a22eaa.jpg', 'Site Web vitrine — capture 4', 3),
  (9, 'projects/89e55b14b6d230aa15de91fa3ec9a52c.jpg', 'Site Web vitrine — capture 5', 4),
  (9, 'projects/1d0fbf4114bad41dc236c41b327143b1.jpg', 'Site Web vitrine — capture 6', 5),
  (9, 'projects/528e268295dda167ae7a68055c1842b5.jpg', 'Site Web vitrine — capture 7', 6),
  (10, 'projects/5afcc9d40f6bf00c58578b6b37c4773a.jpg', 'Site Web — capture 1', 0),
  (10, 'projects/cbd75968b68e5a02e0d3b35b7267bb06.jpg', 'Site Web — capture 2', 1),
  (10, 'projects/eb66f3c2fd91dcff5e7e283a5ffcdcba.jpg', 'Site Web — capture 3', 2),
  (10, 'projects/d83179910b0829a348e3d198c700eeec.jpg', 'Site Web — capture 4', 3),
  (10, 'projects/56c42d9346e7665558cca1e427c1c40c.jpg', 'Site Web — capture 5', 4),
  (10, 'projects/aa67901a93fe2b2ab9988bc9351b7b95.jpg', 'Site Web — capture 6', 5),
  (10, 'projects/6c5593fa7e1efaaf0193d0f9da54eb87.jpg', 'Site Web — capture 7', 6),
  (10, 'projects/a80111133bcdf751c6af6e059491ea0b.jpg', 'Site Web — capture 8', 7),
  (10, 'projects/232c0e987e71eec124ce6828acb9e8fe.jpg', 'Site Web — capture 9', 8),
  (10, 'projects/2d9d2c28a1238a7309ed63905c000d72.jpg', 'Site Web — capture 10', 9),
  (11, 'projects/e8ab1ed99745522c0daa96155d614814.png', 'Logiciel Gestion Caisse — capture 1', 0),
  (11, 'projects/12ca6ee64c046e11612a32e00cd353ac.png', 'Logiciel Gestion Caisse — capture 2', 1),
  (11, 'projects/90e352898060c1048a9e08e57b79e186.png', 'Logiciel Gestion Caisse — capture 3', 2),
  (11, 'projects/d9ae08b55d53cb86023be64c6b8c73a0.png', 'Logiciel Gestion Caisse — capture 4', 3),
  (11, 'projects/f5b1dad93a729223ec6eb8419ed77984.png', 'Logiciel Gestion Caisse — capture 5', 4),
  (11, 'projects/6b1e2a27abed7ca77972adba28a68b1a.png', 'Logiciel Gestion Caisse — capture 6', 5),
  (11, 'projects/c5d3ff2615f4d716ce52a99c5c2cc970.png', 'Logiciel Gestion Caisse — capture 7', 6),
  (11, 'projects/8e5e1719287ba26a3a62b789ba84ef82.png', 'Logiciel Gestion Caisse — capture 8', 7),
  (11, 'projects/fdf07ed9075a3d2a38af45b8ee5cedda.png', 'Logiciel Gestion Caisse — capture 9', 8),
  (11, 'projects/b052c42ff622f3d4cf284e0d41f59fe5.png', 'Logiciel Gestion Caisse — capture 10', 9),
  (11, 'projects/f69311b3e88a44b4a3151b65feffe350.png', 'Logiciel Gestion Caisse — capture 11', 10),
  (11, 'projects/5e5598dcfdee6c8e26add8fd291f6944.png', 'Logiciel Gestion Caisse — capture 12', 11),
  (12, 'projects/da595b9d63d1754d14622514bfc96a73.png', 'Logiciel Gestion Carburant — capture 1', 0),
  (12, 'projects/917d015a5fa78c9a739432118884ed36.png', 'Logiciel Gestion Carburant — capture 2', 1),
  (12, 'projects/1a756a34407a678675746cbe5764818b.png', 'Logiciel Gestion Carburant — capture 3', 2),
  (12, 'projects/d4ed46d76ee244c3dc6e2e42766df3d6.png', 'Logiciel Gestion Carburant — capture 4', 3),
  (12, 'projects/01f586dcbeb947b310945da0ebe74e90.png', 'Logiciel Gestion Carburant — capture 5', 4),
  (12, 'projects/070fc83fc294026346b94671a39e5fe4.png', 'Logiciel Gestion Carburant — capture 6', 5),
  (12, 'projects/356f3a125b420da63aa6f888e80b85d2.png', 'Logiciel Gestion Carburant — capture 7', 6),
  (12, 'projects/9c2479493731685d69891cd764282340.png', 'Logiciel Gestion Carburant — capture 8', 7),
  (12, 'projects/98f343105aabf9011dbe6e3d8a5a8612.png', 'Logiciel Gestion Carburant — capture 9', 8),
  (12, 'projects/5948cc82b8219f37ef661491de00d002.png', 'Logiciel Gestion Carburant — capture 10', 9),
  (12, 'projects/68f07beceab31898d26ab25455b373d0.png', 'Logiciel Gestion Carburant — capture 11', 10),
  (12, 'projects/86727712c0173c6b92b09b2950459b5a.png', 'Logiciel Gestion Carburant — capture 12', 11),
  (12, 'projects/aa2443a2bdf28b095dd2274b24b040ff.png', 'Logiciel Gestion Carburant — capture 13', 12),
  (13, 'projects/6f1bf195df2cfefc0959c523fcddb22f.PNG', 'Logiciel Gestion RH — capture 1', 0),
  (13, 'projects/7ad4b0ac85fea619fb107eca7b055a89.png', 'Logiciel Gestion RH — capture 2', 1),
  (13, 'projects/fd01f2052c256951b868e6565ed4d657.png', 'Logiciel Gestion RH — capture 3', 2),
  (13, 'projects/421e65616bfd2de57cd0d44ab0dd8f2b.png', 'Logiciel Gestion RH — capture 4', 3),
  (13, 'projects/1840e2fcb7845174df45158e44de0018.png', 'Logiciel Gestion RH — capture 5', 4),
  (13, 'projects/27791f77b3cf71b0928fa8a3d461b140.png', 'Logiciel Gestion RH — capture 6', 5),
  (13, 'projects/f67b418a4a893d9e9234d5188dd65744.png', 'Logiciel Gestion RH — capture 7', 6),
  (13, 'projects/f20132eac444235eb0d82efd4d18fbfb.png', 'Logiciel Gestion RH — capture 8', 7),
  (13, 'projects/164223f2d51bc8abc240088c948623f7.png', 'Logiciel Gestion RH — capture 9', 8),
  (13, 'projects/53eadd58476ab2cee92d0d809d95a72e.png', 'Logiciel Gestion RH — capture 10', 9),
  (13, 'projects/c48b3c1ef469e7edbdad19a119847a95.png', 'Logiciel Gestion RH — capture 11', 10),
  (13, 'projects/b6eae4acd8cd641d660d6430dabf8a41.png', 'Logiciel Gestion RH — capture 12', 11),
  (13, 'projects/5df09616e8a0355d0410430407320996.png', 'Logiciel Gestion RH — capture 13', 12),
  (13, 'projects/a61cc8e70bcf370f3adbdeb9c7835208.png', 'Logiciel Gestion RH — capture 14', 13),
  (13, 'projects/e20e38d32e67d3b4ff027da98a85e209.png', 'Logiciel Gestion RH — capture 15', 14),
  (13, 'projects/3353c2c60bb293d0c5cb3a6cd6664fd1.png', 'Logiciel Gestion RH — capture 16', 15),
  (13, 'projects/77a4fa727984e79cc95dafda9301d943.png', 'Logiciel Gestion RH — capture 17', 16),
  (13, 'projects/b71cad171b3901bc876fd0c16aaea957.png', 'Logiciel Gestion RH — capture 18', 17),
  (13, 'projects/20b799fe23859d15dd3106c255c93d46.png', 'Logiciel Gestion RH — capture 19', 18),
  (13, 'projects/2cd128f2987b5a056b718537dcc90678.png', 'Logiciel Gestion RH — capture 20', 19),
  (14, 'projects/f78d0ef66d3a569b9fdcfaa8b202f2a3.png', 'Application Android — capture 1', 0),
  (14, 'projects/0a0e42164d47334a550cc9cc30a6bf68.png', 'Application Android — capture 2', 1),
  (14, 'projects/43f0ea4d14a90378a107bcca446086cb.png', 'Application Android — capture 3', 2),
  (14, 'projects/1ec564f946baa4e8ae49db5195e54038.png', 'Application Android — capture 4', 3),
  (14, 'projects/f7cb5166804c48a4464c47cf875427f1.png', 'Application Android — capture 5', 4),
  (14, 'projects/a780c9eea0253e9000e5bd31ea759830.png', 'Application Android — capture 6', 5),
  (14, 'projects/8fa7187c47c1051aa8dc4c0a748d36b7.png', 'Application Android — capture 7', 6),
  (14, 'projects/c6b6bc92dd1e728b1815c3ba5af5d6aa.png', 'Application Android — capture 8', 7),
  (14, 'projects/d0983e2cd5000ff826f2c6cdfc1e489a.png', 'Application Android — capture 9', 8),
  (14, 'projects/caf8c5a6c689041cd7ec63d1bb7114c6.png', 'Application Android — capture 10', 9),
  (14, 'projects/8cd894e90a3a43720fc92acf9c250597.png', 'Application Android — capture 11', 10),
  (14, 'projects/067a091404d4ff1942f0a4dd3fb22491.png', 'Application Android — capture 12', 11),
  (14, 'projects/88b23ce02c7f2090b16aab3bb58e12ad.png', 'Application Android — capture 13', 12),
  (14, 'projects/357122d02e4111310eeb8517fc290126.png', 'Application Android — capture 14', 13),
  (14, 'projects/fd5d9b456cb46cae00c796f5def2d869.png', 'Application Android — capture 15', 14),
  (14, 'projects/d3160760ce743a34038f223d289b84fc.png', 'Application Android — capture 16', 15),
  (14, 'projects/e6fa9750e6bdd9ed6ffddf2b154763e2.png', 'Application Android — capture 17', 16),
  (14, 'projects/e0490fd4796f33a9adcf2006307e32dd.png', 'Application Android — capture 18', 17),
  (14, 'projects/32485b9757b1c9588e2c3854f894ddd5.png', 'Application Android — capture 19', 18),
  (14, 'projects/dc9b7b6c909e055ef0fd0a6984b91d9e.png', 'Application Android — capture 20', 19),
  (15, 'projects/9ab6b8d93c31eb45cf2973c8b589f282.jpg', 'Application Web — capture 1', 0),
  (15, 'projects/65820487e09c258e349abfbfc9912ff8.jpg', 'Application Web — capture 2', 1),
  (15, 'projects/2a210dac611d5ae78ab7875b0bf62cd5.jpg', 'Application Web — capture 3', 2),
  (15, 'projects/ef49b28812fb576f41d7b80ca9b3a93c.jpg', 'Application Web — capture 4', 3),
  (15, 'projects/4b83b6176635f4ec8aa3df54aaa7583e.jpg', 'Application Web — capture 5', 4),
  (15, 'projects/d166ac1af9a1bb7d17476715835b8f45.jpg', 'Application Web — capture 6', 5),
  (15, 'projects/8ec2f1aed0540d1e41c1b67b4ddfcc21.jpg', 'Application Web — capture 7', 6),
  (15, 'projects/eb47ff78694c4f00ef17672d836c11b5.jpg', 'Application Web — capture 8', 7),
  (15, 'projects/dde13d696a7edb0e75102bdfa4a2db6f.jpg', 'Application Web — capture 9', 8),
  (15, 'projects/52ffc5af27e7a64ed1163e5bf03211d4.jpg', 'Application Web — capture 10', 9),
  (15, 'projects/cc968f330b003782c52cfa2bb89e124b.jpg', 'Application Web — capture 11', 10),
  (15, 'projects/ea82c5771bf88e4be5a27aec2da03a3e.jpg', 'Application Web — capture 12', 11),
  (15, 'projects/53e5ecc5e4fb0f4c23e3383a05476ada.jpg', 'Application Web — capture 13', 12),
  (15, 'projects/57b9c15599eba06783dd658766cc107a.jpg', 'Application Web — capture 14', 13),
  (15, 'projects/a1a9e08b259ecaffd9efbd20b4aecbab.jpg', 'Application Web — capture 15', 14),
  (15, 'projects/a928a9eda86ec9223bfbd293e3f2b5be.jpg', 'Application Web — capture 16', 15),
  (15, 'projects/c510794c6d565d502da6cae286e10bc4.jpg', 'Application Web — capture 17', 16),
  (15, 'projects/e854f9139207762d5ba661344ef1c954.jpg', 'Application Web — capture 18', 17);

insert into public.media (id, page, placement, path, title, description, sort_order, created_at) overriding system value values
  (1, 'about', 'hero', 'about/75a015e012bc070fc57c35ac5a6cec24.svg', 'page de couverture de la page apropos', 'Elle permet de présenter une page a l''allure du site viadeo', 1, '2019-06-28T00:30:34.000Z'),
  (4, 'about', 'top', 'about/3038240dd2f1ac3adebc98e7b6d5cd51.jpg', 'photo de profil', 'Elle permet de présenter une page a l''allure du site viadeo avec une photo de profil', 4, '2019-06-28T00:39:14.000Z'),
  (11, 'home', 'hero', 'home/4ece15686a16006d2b44de5e06e94d4c.jpg', 'photo d''accueil', 'sur cette photo, nous mettons en avant l''image du developpeur et son environnement de travail', 11, '2019-06-28T01:09:05.000Z'),
  (13, 'home', 'middle', 'home/6e60980c24a0230c49747c73cb36ebea.jpg', 'mon experience en programmation- a votre service', 'Affichage des lignes de codes', 13, '2019-06-28T01:18:37.000Z'),
  (14, 'home', 'top', 'home/5b665f4a1839c6d10a152b6bec63488c.jpg', 'Travail d''Equipe', 'Dynamisme-Intérêt des Projets Puissants Facteur de Motivation.-
Rien de pire que de se rendre au bureau tous les matins la mort dans l''âme parce qu''on sait qu''on aura affaire à la même routine que la veille,l''avant veille et ainsi de suite. Dieu Seul sait comment je déteste la robotisation.', 14, '2019-06-28T01:39:33.000Z'),
  (15, 'home', 'top', 'home/089421422ff6f3910109247906028425.jpg', 'developpeur android Certifie Google', 'Certification-Google Developer Group.-j''ai eu le 2ème meilleur prix lors de la cérémonie de remise des diplômes', 15, '2019-06-28T02:10:23.000Z'),
  (16, 'home', 'top', 'home/1eb6f91e79323ea8fd165e9807c715eb.jpg', 'creativite & innovation Technologique', 'Démonstration-Exposition du savoir et du savoir faire.-A travers La discipline et la méthode je trouve toujours le succès dans les Projets.', 16, '2019-06-28T03:13:45.000Z'),
  (17, 'home', 'bottom', 'home/83252e8d84861cebc717622f194b76b7.jpg', 'edward de bono', 'La créativité implique de briser les conventions afin de regarder les choses sous un jour nouveau.', 17, '2019-06-28T03:27:31.000Z'),
  (18, 'home', 'bottom', 'home/cc3fb641e26e564a432d261f76c48dda.jpg', 'anthony robbins', 'Les individus qui réussissent sont ceux qui savent mobiliser toutes leurs ressources mentales et physiques sur un objectif.', 18, '2019-06-28T03:28:54.000Z'),
  (19, 'home', 'bottom', 'home/a552483a4fe3a1d55d538ed61b9e1e84.jpg', 'a. jacquard', 'Without imagination, he could not have creation there.', 19, '2019-06-28T03:30:11.000Z'),
  (20, 'home', 'bottom', 'home/dfe55b6f822f70a65ec3a87285365572.jpg', 'matthieu ricard', 'Il n’y a pas de grande tâche difficile qui ne puisse être décomposée en petites tâches faciles.', 20, '2019-06-28T03:35:35.000Z'),
  (21, 'home', 'footer', 'home/07a2b2910f4e6c67adde58ca2d16258d.jpg', 'si et processus métiers', 'Notre objectif est de contribuer à l’innovation de votre entreprise ou organisation à travers une expertise processus métiers et Système d’information (SI) pour optimiser vos performances.', 21, '2019-06-28T11:09:44.000Z'),
  (22, 'home', 'footer', 'home/fcbe657794e53fd45facd455faa2cfd0.jpg', 'partenariat', 'La réussite au delà d’un projet est le but de la relation de partenariat que nous bâtissons par notre expertise et la qualité de nos résultats.', 22, '2019-06-28T11:19:12.000Z'),
  (24, 'home', 'footer', 'home/b50661c9d6ae513f85d0de1f9aa14d66.jpg', 'concevoir des solutions', 'Nous avons la Capacité à concevoir des solutions innovantes et pragmatiques pour vous garantir la cohérence et la disponibilité des données dans toute l’entreprise.', 24, '2019-06-28T11:33:20.000Z');

insert into public.agenda_items (id, label, starts_at, ends_at, created_at) overriding system value values
  (2, 'Documentaion et Installation', '2020-03-02T10:00:00.000Z', '2020-03-16T17:01:00.000Z', '2020-02-27T16:24:42.000Z'),
  (5, 'Etude du cross platforme Flutter et Dart', '2020-02-03T10:00:00.000Z', '2020-03-31T17:01:00.000Z', '2020-02-27T16:42:07.000Z');

insert into public.ongoing_projects (id, title, description, published, created_at) overriding system value values
  (1, 'Appli de gestion de l''elévage', 'Analyse, Conception, Implémentation et déploiement d''une Application qui se chargera de la gestion de l''Elévage de manière globale.
 Plate-forme dans laquelle elle sera disponible: UWP (Windows 10)', true, '2019-07-27T12:27:11.000Z'),
  (3, 'Apprentissage du cross-platform flutter de google avec le langage dart. => technologie de l''heure', 'Après voir fait mes preuves dans la Technologie Mobile Android, je viens aussi de me lancer dans la l''apprentissage de la technologie Flutter et Dart afin de pouvoir faire du crossplatforme pour palier aux limites de maintenance et financières rencontrées dans le développement Android Natif pour les entreprises.', true, '2020-02-27T16:56:53.000Z');

insert into public.services (id, platform, title, description, technology, technology_version, sort_order) overriding system value values
  (1, 'mobile', 'Applications Mobile', 'Applications Android natives et multiplateformes : analyse, conception, implémentation et déploiement.', 'OS pour la gestion des applications Android natives', 'API 29', 2),
  (2, 'web', 'Applications Web', 'Sites vitrines, plateformes et applications web sur mesure : analyse, conception, implémentation et déploiement.', 'Technologie facilitant la conception d''applications web.', 'web 2.0', 1),
  (3, 'windows', 'Applications Windows', 'Logiciels de bureau et progiciels de gestion (ERP) : analyse, conception, implémentation et déploiement.', 'systeme d''exploitation qui gere les applications windows', '.NET 4.7', 3);

insert into public.quote_module_categories (id, name, sort_order) overriding system value values
  (1, 'Maintenance', 0),
  (2, 'Fonctionnalites', 1),
  (3, 'Webmarketing', 2),
  (4, 'Gestion des projets', 3),
  (5, 'Design et mise en page', 4),
  (6, 'Technologies', 5);

insert into public.quote_modules (id, category_id, title, description, indicative_price, active, created_at) overriding system value values
  (1, 2, 'SYSTEME DE NEWSLETTER', 'Permet d''enregistrer les adresses emails des visiteurs et plutard, les informer des informations concernant les projets réalisés', 10000, true, '2019-07-01T23:50:52.000Z'),
  (2, 2, 'COMPTEUR DE VISITEURS', 'permet d''effectuer un decompte de maniere instantané des adresses IP enregistrées', 20000, true, '2019-07-01T23:53:38.000Z'),
  (3, 2, 'SYSTEME DE CHAT', 'permet d''effectuer un echange de messages instantanément entre correspondant', 15000, true, '2019-07-01T23:54:31.000Z'),
  (4, 5, 'WEBDESIGN', 'Technique permettant de mettre en place un site web conformément a un template prédéfini par un infographe', 35000, true, '2019-07-01T23:57:41.000Z'),
  (5, 4, 'CAHIER DES CHARGES', 'outils en ligne qui permet de planifier les différentes tâches a éffectuer.', 10000, true, '2019-07-02T00:00:04.000Z'),
  (7, 3, 'COMMUNITY MANAGEMENT', 'publicité sur les réseaux sociaux', 15000, true, '2019-07-02T01:17:18.000Z'),
  (9, 2, 'PAIEMENT', 'Interface

de paiement ? Si oui, quel type de paiement (magasin

d’application / carte bancaire / autre ...)', 20000, true, '2019-07-28T12:32:28.000Z'),
  (10, 2, 'PUBLICITE', 'Avez-vous besoin d’espaces publicitaires et de collecte

de revenus publicitaires', 20000, true, '2019-07-28T12:33:20.000Z'),
  (11, 2, 'FONCTIONNALITES D''IMAGE', 'Accès à l’appareil photo, à l’album photo. Possibilité de

faire des graphiques, des calculs.', 20000, true, '2019-07-28T12:34:20.000Z'),
  (12, 2, 'NOTIFICATION PUSH', 'Envoyez des notifications à tous les porteurs de votre application. Une option pratique pour annoncer des promos, évènements et autres...', 20000, true, '2019-07-28T12:48:48.000Z'),
  (14, 3, 'SHOP EN LIGNE ET CATALOGUE', 'Tous vos produits et tarifs dans le mobile de vos clients. Vous créez votre boutique en ligne avec des paiements en CB, PayPal, chèques, virement...', 30000, true, '2019-07-28T12:53:05.000Z'),
  (15, 2, 'JOURNAL D''INFO', 'Partagez tout avec vos clients, et laissez les inter-agir avec vous. Postez une photo, une vidéo ou un commentaire et donnez la parole à vos utilisateurs.', 15000, true, '2019-07-28T12:53:55.000Z'),
  (16, 5, 'DESIGN COMPLET A VOS COULEURS', 'Intégrez votre charte graphique, votre logo, vos couleurs.', 35000, true, '2019-07-28T12:54:43.000Z'),
  (17, 3, 'OFFRES ET REDUCTIONS', 'Dynamisez vos ventes avec des réductions simples, performantes et multi-configurations. Proposez des offres et fidélisez vos clients.', 15000, true, '2019-07-28T12:55:37.000Z'),
  (18, 2, 'ANNONCE', 'Outil parfait pour lancer une affaire de petites annonces locales. Avec cette fonctionnalité, vos utilisateurs seront en mesure de publier des petites annonces de vente.', 25000, true, '2019-07-28T12:56:18.000Z'),
  (19, 3, 'FIDELITE', 'Programme de fidélité et de récompenses sur plusieurs niveaux pour vos clients.

Rendez vos clients plus fidèles.', 25000, true, '2019-07-28T12:57:02.000Z'),
  (20, 3, 'QUIZZ', 'Créez facilement vos propres quiz, et ajoutez-en autant que vous le souhaitez dans vos applications.', 20000, true, '2019-07-28T12:57:29.000Z'),
  (21, 2, 'JOB', 'Outil de création d''annonce de recherche d''emploi', 20000, true, '2019-07-28T12:58:23.000Z'),
  (22, 2, 'RESEAUX SOCIAUX', 'Partagez votre activité et vos pages sociales directement dans votre application. Intégrez Facebook & Twitter simplement.', 15000, true, '2019-07-28T12:59:03.000Z'),
  (23, 2, 'PAGE DE CONTACT', 'Proposez l''appel téléphonique en une touche, la géo localisation et bien plus encore. Vos clients vous contactent du bout des doigts.', 10000, true, '2019-07-28T12:59:39.000Z'),
  (24, 3, 'RELATIONS CLIENTS', 'Créez de l''actif avec votre base clients. Récupérez leurs infos et générez des actions ciblées par e-mailing et autres opérations de marketing.', 15000, true, '2019-07-28T13:00:22.000Z'),
  (25, 2, 'GALERIE PHOTOS & VIDEOS', 'Mettez en avant vos soirées, votre commerce via de belles galeries multimédias. Envoyez simplement vos photos et vidéos depuis votre back office.', 15000, true, '2019-07-28T13:00:56.000Z'),
  (26, 2, 'FORMULAIRE DE RESERVATION', 'Permettez la prise de réservation, avec un module simple, multi-commerces. Très utile pour les restaurateurs, salons de coiffure etc...', 15000, true, '2019-07-28T13:01:31.000Z'),
  (27, 6, 'PAGES', 'Intégration de texte, photo, liens hyper texte. Tout se dont vous aurez besoin pour illustrer ou créer des articles.', 15000, true, '2019-07-28T13:02:34.000Z'),
  (28, 2, 'MUSIQUE, PODCAST,RADIO', 'Intégrer de la musique à votre application, qu''elle soit promotionnelle ou juste en divertissement.', 15000, true, '2019-07-28T13:03:11.000Z'),
  (29, 2, 'REDIRECTION WEB', 'Intégrer des redirections web dans vos applications mobiles', 5000, true, '2019-07-28T13:03:34.000Z'),
  (30, 2, 'FAN PAGE, LIVRE D''OR', 'Permettez à vos utilisateurs de poster des commentaires ou photos.', 30000, true, '2019-07-28T13:04:02.000Z'),
  (31, 2, 'CATALOGUE, MENU', 'Créez toutes sortes de catalogues pour lister vos produits en détail.', 30000, true, '2019-07-28T13:04:50.000Z'),
  (32, 2, 'GEOLOCALISATION', 'Module de géo localisation pouvant être utilisé dans beaucoup de configurations.', 20000, true, '2019-07-28T13:05:51.000Z'),
  (33, 2, 'INTEGRATION DE FLUX RSS', 'Vos flux sont affichés simplement. Partagez les actus qui intéresseront vos clients.', 15000, true, '2019-07-28T13:06:36.000Z'),
  (34, 2, 'MAILCHIMP', 'Proposer à vos clients de rejoindre votre newsletter', 20000, true, '2019-07-28T13:07:05.000Z'),
  (35, 2, 'QUESTIONNAIRE DE SATISFACTION', 'Créer de manière infinie vos enquêtes de satisfaction. Vous pouvez ainsi connaitre le vrai retour clientèle dans sa globalité et ainsi identifier vos faiblesses et vous adaptez aux besoins.', 10000, true, '2019-07-28T13:07:41.000Z'),
  (36, 2, 'BACK-OFFICE', 'Créez et utlisez le back office simplement et sans connaissance technique. Vous administrez votre application vous même. Pas besoin de créer du code.', 50000, true, '2019-07-28T13:08:09.000Z'),
  (37, 2, 'PREVISUALISATION', 'Prévisualiser le rendu final de votre application sur les principaux supports', 20000, true, '2019-07-28T13:08:41.000Z'),
  (38, 2, 'TOUTES VOS STATISTIQUES', 'Suivez en direct l''évolution de vos opérations et accédez aux données complètes de votre appli. (Nombre de téléchargements, base de données etc...)', 15000, true, '2019-07-28T13:09:21.000Z'),
  (39, 3, 'TAGS', 'Grace à cette fonction, customisez le partage social de votre application sur les principaux réseaux sociaux.

TITRE / DESCRIPTION / MOTS CLÉS / ICÔNE', 10000, true, '2019-07-28T13:10:15.000Z'),
  (40, 2, 'IMPORT / EXPORT', 'Permettra d''importer une base de données d''utilisateurs existante, en créant des comptes d''utilisateurs. De la même manière, vous aurez la possibilité d''exporter votre base de données utilisateur de l''application.', null, true, '2019-07-28T13:10:52.000Z'),
  (41, 2, 'INTEGRER LE CONTENU DE VOTRE SITE', 'Affichez le contenu de votre site Wordpress directement sur votre application.

Intégrez le contenu de votre blog sur votre application. Choisissez d''intégrer seulement une ou plusieurs parties. Vous pouvez créer autant de fonctionnalité WordPress que vous le souhaitez, par exemple, intégrer chaque partie de votre blog dans des pages différentes.', 5000, true, '2019-07-28T13:12:31.000Z'),
  (42, 2, 'CREEZ DES ACCESS LIMITES', 'Verrouillez totalement ou partiellement votre application.

Grâce à cette fonctionnalité, vous pourrez verrouiller totalement ou partiellement votre application. Le contenu verrouillé sera accessible uniquement pour les utilisateurs autorisés.

Deux possibilités pour déverrouiller, en scannant un QR code et/ou en proposant à vos utilisateurs de créer un compte', 10000, true, '2019-07-28T13:13:28.000Z'),
  (43, 2, 'AGENDA', 'Partagez l''endroit et la date de vos événements et ceux où vous serez présents.

La fonction Agenda permet d''exposez vos événements de votre page Facebook ou Google Agenda ou vos propres événements personnalisés', 10000, true, '2019-07-28T13:14:20.000Z'),
  (44, 2, 'METEO LOCALE', 'Indiquez la météo à un emplacement défini par vous ou vos utilisateurs

Cette fonctionnalité vous permet d''offrir un widget météorologique dans votre application pour afficher les prévisions pour une ville donnée ou pour les utilisateurs trouver celles pour leurs emplacements. Il vous suffit de choisir un pays et une ville, puis de sauver.', 15000, true, '2019-07-28T13:15:02.000Z'),
  (45, 2, 'CALCULATRICE', 'Cette fonction permet à vos utilisateurs de calculer la part à régler de chacun lors d''un repas

Cette fonctionnalité est un utilitaire sympa et très pratique pour connaitre le montant par personne lors d''un repas ou d''une cotisation entre d''amis.', 10000, true, '2019-07-28T13:16:10.000Z'),
  (46, 2, 'CONTACT', 'Créez des pages de contact complètes pour ne pas perdre une demande

Proposez un accès facile à vos informations de contact, la page indispensable pour concentrer toutes vos informations de contact. Permettre l''appel unique, la géolocalisation, les liens vers des pages sociales et bien plus encore.', 10000, true, '2019-07-28T13:16:52.000Z'),
  (47, 2, 'QR COUPONS', 'Fonctionnalité qui permet d''obenir une réduction en scannant un QR code

Cette fonctionnalité vous permettra de créer des coupons de réduction qui seront débloqués en numérisant un code QR spécifique. Une fois déverrouillé, le client peut utiliser la réduction s''il le veut.', 40000, true, '2019-07-28T13:17:46.000Z'),
  (48, 2, 'POLITIQUE DE CONFIDENTIALITE', 'Ajoutez facilement vos mentions légales et juridiques.

Cette fonctionnalité vous permet d''ajouter facilement vos informations juridiques, de confidentialité ou mentions générales de ventes, très facilement.', 10000, true, '2019-07-28T13:18:31.000Z'),
  (49, 2, 'SCAN CODE', 'Scannez des QR codes afin d''impliquer vos utilisateurs

Cette fonctionnalité permet de scanner les QRcode. Le fonctionnement est simple, la fonction active la caméra du smartphone qui permet de scanner', 30000, true, '2019-07-28T13:19:18.000Z'),
  (50, 2, 'TWITTER', 'Fonctionnalité qui permet d''inclure votre compte Twitter dans votre application.

Avec la fonctionnalité Twitter, vous pourrez inclure votre propre compte Twitter dans votre application.', 5000, true, '2019-07-28T13:20:07.000Z'),
  (51, 2, 'SYSTEME DE RECHERCHE VIA L''APPLI, AVEC FILTRAGE DYNAMIQUE', 'Même avec des écrans grand format et des fonctions d''autocorrection, taper sur un écran mobile reste inconfortable et les utilisateurs doivent régulièrement retaper et corriger leurs frappes. Ce qui, lorsqu’ils recherchent un produit, peut vite devenir frustrant!

Le filtrage dynamique lors d''une recherche est l''une des fonctionnalités de l''application mobile qui rendra votre application plus intuitive et lui donnera, pendant la saisie, un look moderne. La plupart des plateformes mobiles ont des options de filtrage de données intégrées. Donc, le filtrage dynamique devrait être facile à mettre en œuvre.', 25000, true, '2019-07-28T13:21:13.000Z'),
  (52, 5, 'SLIDES IMAGES', 'passage des images dans un interval régulier', 10000, true, '2019-07-28T13:49:58.000Z'),
  (53, 2, 'MULTILINGUE', 'possibilité d''avoir plusieurs langues dans une palte-forme', 30000, true, '2019-07-28T13:51:45.000Z'),
  (54, 5, 'COMPATIBILITES NAVIGATEURS', 'gestion de la compatibilité avec les autres navigateurs', null, true, '2019-07-28T13:52:52.000Z'),
  (55, 5, 'PAGE ERREUR 404', 'lorsque la page est introuvable', null, true, '2019-07-28T13:53:18.000Z'),
  (56, 1, 'PLAN DU SITE DYNAMIQUE', 'schéma de conception', null, true, '2019-07-28T13:54:36.000Z'),
  (57, 1, 'Robots.txt', 'pour la gestion de l''indexation et la non indexage de certaines pages par les moteurs de recherche', null, true, '2019-07-28T13:55:22.000Z'),
  (58, 1, 'Sitemap.xml', 'pour la gestion de l''indexation et la non indexage de certaines pages par les moteurs de recherche', null, true, '2019-07-28T13:55:31.000Z'),
  (59, 1, 'REECRITURE D''URL', 'meilleur gestion des liens', null, true, '2019-07-28T13:55:51.000Z'),
  (60, 2, 'MOTEUR DE RECHERCHE INTERNE', 'recherches', null, true, '2019-07-28T13:56:24.000Z'),
  (61, 2, 'GOOGLE ANALYTICS', 'statistique de tous les mouvements effectués sur la plateforme', null, true, '2019-07-28T13:57:04.000Z'),
  (62, 1, 'Hebergement rapide et illimite', 'Profitez de pages illimitées, d''un trafic illimité, d''un nombre illimité de visites, d''une grande capacité de stockage et d''Internet en haut débit. Nous nous chargeons de gérer votre site afin de vous offrir le meilleur hébergement, sans que vous ayez à vous soucier des détails techniques.', 25000, true, '2019-07-29T13:19:04.000Z'),
  (63, 3, 'Sans publicite', 'Nous n''affichons pas de publicité sur votre site, mais vous pouvez insérer votre propre publicité si vous le souhaitez.', null, true, '2019-07-29T13:19:20.000Z'),
  (64, 2, 'Images', 'Ajoutez, modifiez et stockez vos images dans le gestionnaire de fichiers de SiteW. Vous pouvez charger vos fichiers personnels sur votre site, à partir de votre ordinateur. Il vous sera également possible de puiser dans l''immense banque d''images gratuites et libres de droit.', null, true, '2019-07-29T13:19:54.000Z'),
  (65, 2, 'Galerie photos', 'Le module Galerie permet de présenter joliment toutes vos images et photos (nombreuses options d''affichage : diaporama, galerie, carrousel...).', 15000, true, '2019-07-29T13:20:11.000Z'),
  (66, 2, 'Videos et musique', 'Vous pouvez télécharger vos fichiers personnels ou des fichiers publics en passant par les deux plateformes de partage de vidéos Youtube et Dailymotion (Options de lecture automatique, lecture en boucle...). Ajoutez un lecteur de musique pour jouer vos MP3, de la musique SoundCloud publique ou une playlist. Ajoutez un fond musical à votre site et offrez à vos visiteurs une expérience unique.', 15000, true, '2019-07-29T13:23:31.000Z'),
  (67, 2, 'Protection du contenu', 'Protégez certaines images ou tous les éléments de votre site (textes inclus) en empêchant vos visiteurs de copier facilement votre contenu.', null, true, '2019-07-29T13:23:54.000Z'),
  (68, 2, 'Pages protegees', 'Nous permettons de restreindre l''accès à certaines pages soit via un mot de passe, soit avec un paiement mobile, ou encore en limitant l''accès aux membres du site (tous les membres ou certains seulement).', 10000, true, '2019-07-29T13:24:11.000Z'),
  (69, 2, 'Interactivite(Creer un blog)', 'Créez un joli blog complet et totalement personnalisable, ou ajoutez une section blog à votre site. Publiez un nombre illimité d''articles et interagissez avec vos visiteurs grâce à des commentaires.', 25000, true, '2019-07-29T13:24:45.000Z'),
  (70, 2, 'Membres', 'Vos visiteurs peuvent ajouter facilement des commentaires sur votre site. Le module contient toutes les fonctionnalités dont vous avez besoin pour rendre votre site interactif et attrayant. Pourquoi ne pas créer une page livre d''or ?', 15000, true, '2019-07-29T13:25:01.000Z'),
  (71, 2, 'Formulaire de contact', 'Avec le module Contact, les visiteurs peuvent vous envoyer des emails directement depuis votre site Internet. De plus, vous pourrez récolter des coordonnées afin de garder le contact avec vos prospects et de mieux connaître vos clients.', 10000, true, '2019-07-29T13:25:12.000Z'),
  (72, 2, 'Forum d''echanges', 'Ce module est particulièrement adapté pour ceux qui souhaitent par exemple créer un site communautaire ou créer un site d’association. Il permet à vos visiteurs de discuter directement sur votre site ou de donner leur opinion sur un sujet par exemple.', 10000, true, '2019-07-29T13:25:33.000Z'),
  (73, 2, 'Applications Facebook', 'Plusieurs outils Facebook sont disponibles : vous pouvez les insérer sur votre site et ainsi augmenter votre nombre de fans.', 15000, true, '2019-07-29T13:25:48.000Z'),
  (74, 2, 'Partage sur les reseaux sociaux', 'Avec le module Social de SiteW , vos visiteurs peuvent facilement partager votre site, vos produits et/ou vos articles de blog sur plus de 100 réseaux sociaux.', 10000, true, '2019-07-29T13:26:00.000Z'),
  (75, 2, 'Module Carte GoogleMaps', 'Vos visiteurs peuvent trouver votre emplacement instantanément en visitant votre site. Vous devez seulement ajouter une carte, une position, un marqueur et un message. Vous pouvez même insérer des formes ou des marqueurs personnalisés.', 15000, true, '2019-07-29T13:26:13.000Z'),
  (76, 2, 'Applications, HTML et services externes (API)', 'Vous pouvez insérer du contenu HTML issu de services externes à votre site. Cela vous permettra d''ajouter des fonctionnalités à votre site et d''utiliser des applications spécifiques provenant de services tiers. De cette façon, vous pourrez rendre votre site totalement unique. Voici quelques exemples de tels services : vidéos en streaming, animations, boutons de paiement, formulaires personnalisés, calendrier, widget météo,...', 30000, true, '2019-07-29T13:26:55.000Z'),
  (77, 2, 'Presentez vos produits en un seul clic', 'Vous pouvez insérer du contenu HTML issu de services externes à votre site. Cela vous permettra d''ajouter des fonctionnalités à votre site et d''utiliser des applications spécifiques Créez une boutique en ligne et ajoutez un nombre illimité de produits en quelques clics seulement. Votre boutique est instantanément en ligne et prête à accueillir de nouveau clients.', 10000, true, '2019-07-29T13:27:22.000Z'),
  (78, 2, 'Options de produit', 'Ajoutez des options aux produits de votre boutique. Par exemple, vous pouvez offrir différentes tailles et couleurs pour chacun des produits de votre boutique en ligne.', 15000, true, '2019-07-29T13:27:32.000Z'),
  (79, 2, 'Methodes de paiement', 'Votre boutique en ligne accepte la plupart des moyens de paiement sans commission : bon de commande, chèque, virement, Paypal et carte de crédit. Nous pouvons également intégrer d''autres solutions de paiement (banques, prestataires de paiement) sur demande.', 25000, true, '2019-07-29T13:27:44.000Z'),
  (80, 2, 'Frais de port', 'Les frais de port sont calculés automatiquement grâce à une méthode personnalisable (en fonction du poids de la commande, du nombre de produits, du montant du panier par palier ou par pourcentage,...), le tout extrêmement facilement.', 15000, true, '2019-07-29T13:27:58.000Z'),
  (81, 2, 'Suivi de commande', 'Gérer simplement et efficacement votre site ecommerce avec le suivi de commandes de SiteW. Vous pouvez accéder à votre liste de commandes et visualiser tous les statuts de vos commandes (payé, envoyé, annulé, etc.).', 25000, true, '2019-07-29T13:28:09.000Z'),
  (82, 2, 'Relations Client', 'Pour chaque commande, vous pouvez garder le contact avec votre client grâce à l''historique de conversation des commandes.', 15000, true, '2019-07-29T13:28:38.000Z'),
  (83, 2, 'Recherche des produits', 'Grâce à une barre de recherche performante, vos visiteurs pourront trouver facilement et rapidement ce qu’ils recherchent sur votre e-boutique. Cela aura l’avantage de désamorcer certains freins à l’achat, tout en améliorant l''expérience-client de vos visiteurs.', 10000, true, '2019-07-29T13:28:56.000Z'),
  (84, 2, 'Gestion automatique des stocks', 'Activez l’affichage du stock et informez vos visiteurs du nombre restant d’articles disponibles sur votre boutique en ligne. Les stocks peuvent être mis à jour automatiquement lorsqu''une commande est reçue et la page de gestion des produits permet de suivre et mettre à jour tout votre stock.', 20000, true, '2019-07-29T13:29:10.000Z'),
  (85, 2, 'Facturation automatique', 'Activez l’affichage du stock et informez vos visiteurs du nombre restant d’articles disponibles Cette fonction permet la création de factures avec mention de la TVA, automatique ou sur demande du client.', 25000, true, '2019-07-29T13:29:23.000Z'),
  (86, 5, 'Site Responsive', 'Notre outil a été spécialement conçu pour vous permettre de créer un site responsive moderne, élégant selon vos besoins.', null, true, '2019-07-29T13:29:39.000Z'),
  (87, 5, 'Personnalisez l''affichage de votre site', 'Vous pouvez redimensionner, organiser, ajouter et masquer tous les éléments que vous souhaitez sur tous les supports. Vous pouvez ainsi proposer aux utilisateurs de smartphones et tablettes une experience unique sur votre site Internet.', 15000, true, '2019-07-29T13:30:46.000Z'),
  (88, 5, 'Barre de navigation', 'Moderne, ergonomique et pratique cette barre offre une navigation optimale à vos visiteurs et leur permet de vous contacter rapidement (via un numéro de téléphone, une adresse email, une carte de navigation,...).', null, true, '2019-07-29T13:31:10.000Z'),
  (89, 1, 'Noms de domaine', 'SiteW vous aide à choisir un nom de domaine parmi un vaste choix d''extensions, à partir de suggestions qui vous correspondent. Le domaine est ensuite automatiquement configuré pour afficher votre site en mode sécurisé (HTTPS).', 7000, true, '2019-07-29T13:32:51.000Z'),
  (90, 1, 'Adresse mail Pro', 'Dès que vous avez choisi votre nom de domaine, vous pouvez lui associer une (ou des) adresse(s) mail professionnelle(s). Ainsi, vos clients pourront vous écrire à cette adresse et vous aurez aussi la possibilité de l’utiliser en tant qu’expéditeur. Pas de configuration de boîte mail compliquée, puisque vous pouvez directement transférer vos messages à l''adresse mail de votre choix.', 5000, true, '2019-07-29T13:33:12.000Z'),
  (91, 1, 'Protection contre le vol', 'Dès que vous avez choisi votre nom de domaine, vous pouvez lui associer une (ou des) adresse(s) mail professionnelle(s). Ainsi, vos clients pourront vous écrire à cette adresse et vous SiteW se charge de renouveler votre domaine tous les ans et vous protège ainsi contre le vol de nom de domaine et de contenu de site.', 5000, true, '2019-07-29T13:33:31.000Z'),
  (92, 1, 'Domaine externe', 'Dès que vous avez choisi votre nom de domaine, vous pouvez lui associer une (ou des) Si vous possédez déjà un nom de domaine, nous vous aidons à le configurer pour votre site SiteW. Nous pouvons gérer cela directement avec votre ancien fournisseur pour une transition sans heurts, ou vous pouvez suivre les instructions personnalisées pour configurer et transférer vous-même votre domaine', 5000, true, '2019-07-29T13:33:46.000Z'),
  (93, 1, 'Gestionnaires d''emails externes', 'Dès que vous avez choisi votre nom de domaine, vous pouvez lui associer une (ou des) Si vous possédez déjà un nom de domaine, nous vous aidons à le configurer pour votre site SiteW. Nous Installez Google Mailbox ou utilisez n''importe quelle solution de marketing par email.', 5000, true, '2019-07-29T13:34:01.000Z'),
  (94, 1, 'Configuration avancee', 'SiteW vous fournit une interface vous permettant de gérer les DNS de vos domaines.', 15000, true, '2019-07-29T13:34:16.000Z'),
  (95, 5, 'Templates personnalisables', 'Déclinés en milliers de couleurs et personnalisables, les templates proposés par SiteW vous permettront de créer un site parfaitement adapté à vos objectifs et à votre activité. Mieux que des designs spécifiques et complexes, nous vous offrons des designs simples que vous pouvez personnaliser avec des images et des éléments graphiques de toutes sortes. Ce qui rend SiteW si puissant, c''est cette possibilité de placer votre contenu n''importe où sur la page, en additionnant les modules sans limites de création.', 30000, true, '2019-07-29T13:34:32.000Z'),
  (96, 5, 'Elements graphiques', 'Déclinés en milliers de couleurs et personnalisables, les templates proposés par SiteW vous permettront de créer un site parfaitement adapté à vos objectifs et à votre activité. Mieux que des designs spécifiques et complexes, nous vous offrons des designs simples que vous pouvez Grâce au différents modules Widget, vous pouvez ajouter des formes, des titres, des boutons personnalisés... à votre site. Personnalisez la favicon de votre site : il s''agit de l''icône qui s''affiche sur l''onglet de votre navigateur.', 15000, true, '2019-07-29T13:34:46.000Z'),
  (97, 5, 'Image d''arriere plan', 'Déclinés en milliers de couleurs et personnalisables, les templates proposés par SiteW vous permettront de créer un site parfaitement adapté à vos objectifs et à votre activité. Mieux que des designs spécifiques et complexes, nous vous offrons des designs simples que vous pouvez Créez un site et changez l''image de fond de votre site Internet. Vous aurez ainsi la possibilité de rendre votre site totalement unique en un seul clic.', 5000, true, '2019-07-29T13:35:02.000Z'),
  (98, 5, 'Largeur d''ecran', 'Vous pouvez configurer vos images et vos vidéos pour qu''ils s''affichent sur toute la largeur du navigateur afin de créer un design dynamique.', null, true, '2019-07-29T13:35:20.000Z'),
  (99, 5, 'Effets', 'SiteW vous fournit plusieurs effets de design qui vous permettent de rendre votre site totalement unique. Vous pouvez faire pivoter les modules. Pendant l''hiver, vous pouvez utiliser l''effet neige.', null, true, '2019-07-29T13:35:29.000Z'),
  (100, 5, 'Personnalisation CSS avancee', 'Il est possible de modifier le style (couleur, police, taille de texte,...) de certains éléments. Ceci peut être réalisé en insérant des règles CSS personnalisées.', null, true, '2019-07-29T13:35:41.000Z'),
  (101, 3, 'Boostez votre referencement', 'Le référencement est un aspect essentiel de votre site. SiteW utilise toutes les techniques existantes pour créer un site avec le meilleur positionnement dans les moteurs de recherche sans aucun travail de votre part (robots.txt, meta-tags, sitemap, redirections 301, nom de domaine, HTTPS et SSL, Site responsive, balises H1 H2, ...). De nombreux outils faciles à utiliser permettront à votre site d''atteindre les premières places de Google.', 25000, true, '2019-07-29T13:36:17.000Z'),
  (102, 3, 'Assistant referencement', 'Suivez votre progression pendant que vous créez votre site avec des conseils facile à suivre.', 10000, true, '2019-07-29T13:36:34.000Z'),
  (103, 3, 'Titres, meta-descriptions et URLs personnalises', 'Pour vous permettre d''être plus visible sur les moteurs de recherche, vous pouvez personnaliser vos titres, meta-descriptions, URLs et vos mots-clés pour chaque page. Il est également possible de personnaliser les titres et descriptions des pages-produits et des articles de blog. Le code source du site sera toujours optimisée pour les moteurs de recherche sans que vous ayez besoin de comprendre la complexité du développement HTML.', 10000, true, '2019-07-29T13:36:47.000Z'),
  (104, 3, 'Soumission a Google', 'Pour vous permettre d''être plus visible sur les moteurs de recherche, vous pouvez personnaliser vos titres, meta-descriptions, URLs et vos mots-clés pour chaque page. Il est également possible L''étape d''enregistrement auprès de Google est gérée automatiquement grâce aux informations que fournit SiteW aux moteurs de recherche. Vous pouvez même suivre l''évolution de votre référencement directement sur votre compte SiteW.', null, true, '2019-07-29T13:36:59.000Z'),
  (105, 3, 'Interface simple et intuitive', 'Pour vous permettre d''être plus visible sur les moteurs de recherche, vous pouvez personnaliser vos titres, meta-descriptions, URLs et vos mots-clés pour chaque page. Il est également possible Vous pouvez visualiser les statistiques de votre site directement depuis votre tableau de bord SiteW: nombre de visites, nombre de pages vues, origine géographique des visiteurs, termes de recherche pour trouver votre site,... Vous pouvez obtenir des statistiques plus détaillées en installant facilement le suivi Google Analytics.', null, true, '2019-07-29T13:37:31.000Z'),
  (106, 3, 'Site Ultra rapide', 'Votre site est conçu pour être ultra rapide en suivant les recommandations de Google Page Speed. Les sites lents découragent les visiteurs et sont pénalisés dans les résultats de recherche.', 25000, true, '2019-07-29T13:37:43.000Z'),
  (107, 3, 'Rich snippets', 'Les moteurs de recherche évoluent constamment et affichent de plus en plus d''informations utiles dans les résultats de recherche. Site W leur fournit toutes sortes d''informations, afin, par exemple, que les prix des produits s''affichent directement dans les résultats.', 15000, true, '2019-07-29T13:37:56.000Z'),
  (108, 3, 'Referencement des images', 'Vous pouvez indiquer des descriptions personnalisées (attributs Alt) à vos images pour améliorer leur référencement dans les moteurs de recherche d''images.', 5000, true, '2019-07-29T13:38:09.000Z'),
  (109, 3, 'Publicites payantes', 'Vous pouvez promouvoir votre site à l''aide de n''importe quel service payant de publicité. De nombreux services tels que Google Adwords ou Facebook Ads offrent des crédits gratuits lors de l''inscription.', 10000, true, '2019-07-29T13:38:20.000Z'),
  (110, 3, 'Google Search Console', 'Il est facile d''installer Google Search Console avec SiteW et ainsi de suivre votre référencement directement à partir de Google (position des mots clés, visites depuis Google, ...).', null, true, '2019-07-29T13:38:32.000Z'),
  (111, 1, 'Securite et mises a jour (Securite/Cloud )', 'Nous vous offrons un hébergement efficace. Vos sites et vos fichiers sont hébergés sur notre infrastructure redondante ultra-performante, composée de serveurs sécurisés dispersés sur des datacentres situés dans le monde entier et disposant d''une grande quantité de bande passante (capacité de plus de 4 Tbps).', 25000, true, '2019-07-29T13:39:06.000Z'),
  (112, 1, 'Maintenance quotidienne et mise a jour', 'Nous mettons à jour nos serveurs quotidiennement afin de s''assurer qu''il n''y a pas de failles dans notre infrastructure. Votre site est ainsi dénué de vulnérabilités connues.', 15000, true, '2019-07-29T13:39:19.000Z'),
  (113, 1, 'Sauvegarde automatique', 'Des sauvegardes régulières nous permettent de garantir un rétablissement de service même en cas de problème lié à des dysfonctionnements logiciels ou matériels.', 5000, true, '2019-07-29T13:39:30.000Z'),
  (114, 1, 'HTTPS et SSL', 'Tous vos noms de domaine sont hébergés en HTTPS afin de sécuriser votre site à 100%. Cela vous permettra de gagner la confiance de vos clients et également d''augmenter votre référencement.', 10000, true, '2019-07-29T13:39:43.000Z'),
  (115, 1, 'Ajout frequent de nouvelles fonctionnalites', 'Notre outil de création de site est régulièrement mis à jour afin de vous offrir de nouvelles fonctions et de nouvelles options. De cette façon, nous sommes certains de vous offrir la meilleure expérience possible.', 25000, true, '2019-07-29T13:39:57.000Z'),
  (116, 1, 'Aide contextuelle', 'Sur la page de création de site, une visite guidée vous aide au début de la création de votre site. Et dès que vous utilisez un outil ou une fonction, une aide est affichée au survol de la souris.', null, true, '2019-07-29T13:40:18.000Z'),
  (117, 1, 'FAQ', 'Vous pouvez consulter gratuitement nos listes de FAQ (plus de 150 à ce jour) pour vous aider à créer un site.', 15000, true, '2019-07-29T13:40:38.000Z'),
  (118, 1, 'caroussel', 'disporama d''images défillantes', 15000, true, '2019-07-29T13:42:22.000Z'),
  (119, 2, 'CALCUL DU SALAIRE', 'CALCUL DU SALAIRE', 30000, true, '2019-07-30T08:13:39.000Z'),
  (120, 2, 'FICHE POINTAGE', 'FICHE POINTAGE', 30000, true, '2019-07-30T08:13:57.000Z'),
  (121, 2, 'CALCUL CONGES PAYE', 'CALCUL CONGES PAYE', 30000, true, '2019-07-30T08:14:18.000Z'),
  (122, 2, 'CALCUL ACOMPTE SUR SALAIRE', 'CALCUL ACOMPTE SUR SALAIRE', 20000, true, '2019-07-30T08:14:34.000Z'),
  (123, 2, 'CALCUL ABSENCES', 'CALCUL ABSENCES', 15000, true, '2019-07-30T08:14:51.000Z'),
  (124, 2, 'ELEMENTS DU SALAIRE', 'ELEMENTS DU SALAIRE', null, true, '2019-07-30T08:15:15.000Z'),
  (125, 2, 'CHARGE PATRONALE', 'CHARGE PATRONALE', null, true, '2019-07-30T08:15:24.000Z'),
  (126, 2, 'RETENUES SALARIALES', 'RETENUES SALARIALES', null, true, '2019-07-30T08:15:33.000Z'),
  (127, 2, 'INTEGRATION D''UNE FICHE DU PERSONNEL', 'INTEGRATION D''UNE FICHE DU PERSONNEL', null, true, '2019-07-30T08:16:01.000Z'),
  (128, 2, 'INTEGRATION D''UN DOSSIER DISCIPLINAIRE', 'INTEGRATION D''UN DOSSIER DISCIPLINAIRE', null, true, '2019-07-30T08:16:24.000Z'),
  (129, 2, 'INTEGRATION DE LA GENERATION MENSUELLE DES SALAIRES', 'INTEGRATION DE LA GENERATION MENSUELLE DES SALAIRES', null, true, '2019-07-30T08:16:46.000Z'),
  (130, 2, 'INTEGRATION CONGE TECHNIQUE DANS LA PAIE', 'INTEGRATION CONGE TECHNIQUE DANS LA PAIE', null, true, '2019-07-30T08:16:57.000Z'),
  (131, 2, 'INTEGRATION PRISE EN CHARGE MEDICALE', 'INTEGRATION PRISE EN CHARGE MEDICALE', null, true, '2019-07-30T08:17:11.000Z'),
  (132, 2, 'INTEGRATION DU RAPPEL SALAIRE', 'INTEGRATION DU RAPPEL SALAIRE', null, true, '2019-07-30T08:17:37.000Z'),
  (133, 2, 'INTEGRATION DE L''ETAT DE POINTAGE', 'INTEGRATION DE L''ETAT DE POINTAGE', null, true, '2019-07-30T08:18:00.000Z'),
  (134, 2, 'INTEGRATION DE L''ETAT DE POINTAGE OURNALIER, HEBDOMADAIRE, MENSUEL', 'INTEGRATION DE L''ETAT DE POINTAGE OURNALIER, HEBDOMADAIRE, MENSUEL', null, true, '2019-07-30T08:18:15.000Z'),
  (135, 2, 'INTEGRATION DE L''ETAT DE PAIE', 'INTEGRATION DE L''ETAT DE PAIEMENSUEL', null, true, '2019-07-30T08:18:32.000Z'),
  (136, 2, 'INTEGRATION DE L''EDITION BULLLETIN DE PAIE', 'INTEGRATION DE L''EDITION BULLLETIN DE PAIE', null, true, '2019-07-30T08:18:48.000Z'),
  (137, 2, 'INTEGRATION DE L''ETAT DU PERSONNEL', 'INTEGRATION DE L''ETAT DU PERSONNEL', null, true, '2019-07-30T08:19:02.000Z'),
  (138, 2, 'INTEGRATION DE L''ETAT DES ABSENCES', 'INTEGRATION DE L''ETAT DES ABSENCES', null, true, '2019-07-30T08:19:14.000Z'),
  (139, 2, 'INTEGRATION DE L''ETAT PRISE EN CHARGES DU PERSONNEL', 'INTEGRATION DE L''ETAT PRISE EN CHARGES DU PERSONNEL', null, true, '2019-07-30T08:19:25.000Z'),
  (140, 2, 'INTEGRATION DE L''IMPORTATION DU PERSONEL', 'INTEGRATION DE L''IMPORTATION DU PERSONEL', null, true, '2019-07-30T08:19:40.000Z'),
  (141, 2, 'INTEGRATION DE L''IMPORTATION CONGE TECHNIQUE', 'INTEGRATION DE L''IMPORTATION CONGE TECHNIQUE', null, true, '2019-07-30T08:19:52.000Z'),
  (142, 2, 'INTEGRATION DE L''EXPORTATION VERS EXCEL', 'INTEGRATION DE L''EXPORTATION VERS EXCEL', null, true, '2019-07-30T08:20:04.000Z'),
  (143, 2, 'INTEGRATION DES CONTRATS DE TRAVAIL', 'INTEGRATION DES CONTRATS DE TRAVAIL', null, true, '2019-07-30T08:20:35.000Z'),
  (144, 2, 'INTEGRATION DES FOURNISSEURS', 'INTEGRATION DES FOURNISSEURS', null, true, '2019-07-30T08:20:58.000Z'),
  (145, 2, 'INTEGRATION DES BON DE COMMANDES', 'INTEGRATION DES BON DE COMMANDES', null, true, '2019-07-30T08:21:14.000Z'),
  (146, 2, 'INTEGRATION DES FICHES ARTICLES', 'INTEGRATION DES FICHES ARTICLES', null, true, '2019-07-30T08:22:37.000Z'),
  (147, 2, 'INTEGRATION DES INVENTAIRES', 'INTEGRATION DES INVENTAIRES', null, true, '2019-07-30T08:22:54.000Z'),
  (148, 2, 'INTEGRATION DU CODE BARRE', 'INTEGRATION DU CODE BARRE', null, true, '2019-07-30T08:23:16.000Z'),
  (149, 2, 'INTEGRATION DES ENTREES EN STOCK', 'INTEGRATION DES ENTREES EN STOCK', null, true, '2019-07-30T08:23:34.000Z'),
  (150, 2, 'INTEGRATION DES SORTIES EN STOCK', 'INTEGRATION DES SORTIES EN STOCK', null, true, '2019-07-30T08:23:45.000Z'),
  (151, 2, 'INTEGRATION DES RETOURS EN STOCK', 'INTEGRATION DES RETOURS EN STOCK', null, true, '2019-07-30T08:23:56.000Z'),
  (152, 2, 'INTEGRATION DES AJUSTEMENTS EN STOCK', 'INTEGRATION DES AJUSTEMENTS EN STOCK', null, true, '2019-07-30T08:24:07.000Z'),
  (153, 2, 'INTEGRATION DES PERTES EN STOCK', 'INTEGRATION DES PERTES EN STOCK', null, true, '2019-07-30T08:24:19.000Z'),
  (154, 2, 'INTEGRATION DES EDITIONS DE FACTURES', 'INTEGRATION DES EDITIONS DE  FACTURES', null, true, '2019-07-30T08:24:40.000Z'),
  (155, 2, 'INTEGRATION DES ETATS DE STOCK', 'INTEGRATION DES ETATS DE STOCK', null, true, '2019-07-30T08:25:00.000Z'),
  (156, 2, 'INTEGRATION DES ETATS DE MOUVEMENTS DE STOCK', 'INTEGRATION DES ETATS DE MOUVEMENTS DE STOCK', null, true, '2019-07-30T08:25:26.000Z'),
  (157, 2, 'INTEGRATION DES RAPPORTS INVENTAIRES', 'INTEGRATION DES RAPPORTS INVENTAIRES', null, true, '2019-07-30T08:25:40.000Z'),
  (158, 2, 'INTEGRATION DES BORDEREAUX LIVRAISON', 'INTEGRATION DES BORDEREAUX LIVRAISON', null, true, '2019-07-30T08:26:00.000Z'),
  (159, 2, 'INTEGRATION DES ETATS DES ARTICLES', 'INTEGRATION DES ETATS DES ARTICLES', null, true, '2019-07-30T08:26:20.000Z'),
  (160, 2, 'INTEGRATION DES POSSIBILITES CHANGEMENT DE MOT DE PASSE', 'INTEGRATION DES POSSIBILITES CHANGEMENT DE MOT DE PASSE', null, true, '2019-07-30T08:26:40.000Z'),
  (161, 2, 'INTEGRATION DES POSSIBILITES IMPORTATIONS DES ARTICLES', 'INTEGRATION DES POSSIBILITES IMPORTATIONS DES ARTICLES', null, true, '2019-07-30T08:28:21.000Z'),
  (162, 2, 'INTEGRATION DES POSSIBILITES IMPORTATION DES QUANTITES D''ARTICLES', 'INTEGRATION DES POSSIBILITES IMPORTATION DES QUANTITES D''ARTICLES', null, true, '2019-07-30T08:28:41.000Z'),
  (163, 2, 'INTEGRATION DES POSSIBILITES D''EXPORTATION VERS EXCEL', 'INTEGRATION DES POSSIBILITES D''EXPORTATION VERS EXCEL', null, true, '2019-07-30T08:29:00.000Z'),
  (164, 4, 'PLANIFICATIONS DES RESSOURCES', 'GESTION DE PROJETS', null, true, '2019-07-30T08:30:36.000Z'),
  (165, 4, 'INTEGRATION D''UN TABLEAU D''ANALYSE', 'INTEGRATION D''UN TABLEAU D''ANALYSE', null, true, '2019-07-30T08:31:58.000Z'),
  (166, 3, 'GESTION DES DOCUMENTS', 'GESTION DES DOCUMENTS', 10000, true, '2019-07-30T08:33:44.000Z'),
  (167, 3, 'GESTION DES SERVICES', 'GESTION DES SERVICES', null, true, '2019-07-30T08:33:59.000Z'),
  (168, 3, 'GESTION DES VENTES ET MARKETING', 'GESTION DES VENTES ET MARKETING', null, true, '2019-07-30T08:34:46.000Z'),
  (169, 2, 'TRANSFERT D''ARTICLES DE MAGASIN EN MAGASIN', 'TRANSFERT D''ARTICLES DE MAGASIN EN MAGASIN', null, true, '2019-07-30T08:42:04.000Z'),
  (170, 2, 'BLOCAGE D''ARTICLES POUR ACHAT', 'BLOCAGE D''ARTICLES POUR ACHAT', null, true, '2019-07-30T08:42:27.000Z'),
  (171, 2, 'BLOCAGE D''ARTICLES POUR MOUVEMENT', 'BLOCAGE D''ARTICLES POUR MOUVEMENT', null, true, '2019-07-30T08:42:41.000Z'),
  (172, 2, 'IDENTIFICATION DE L''ETAT D''AVANCEMENT D''UN ACHAT', 'L’identification à tout moment de l’état d’avancement d’une demande d’achat ou d’une commande', null, true, '2019-07-30T08:43:40.000Z'),
  (173, 2, 'CONTROLE ET VALIDATION DES ENTREES ET SORTIES DE STOCKS', 'CONTROLE ET VALIDATION DES ENTREES ET SORTIES DE STOCKS', null, true, '2019-07-30T08:44:33.000Z'),
  (174, 2, 'TRAITEMENT DES RETOURS EN STOCK', 'TRAITEMENT DES RETOURS EN STOCK', null, true, '2019-07-30T08:44:53.000Z'),
  (175, 2, 'MESURE AUTOMATIQUE DES ECARTS DE QUANTITE', 'MESURE AUTOMATIQUE DES ECARTS DE QUANTITE', null, true, '2019-07-30T08:45:39.000Z'),
  (176, 6, 'C#', 'LANGAGE DE PROGRAMMATION WINDOWS', null, true, '2019-07-30T08:46:29.000Z'),
  (177, 6, 'SQL SERVER 2016', 'SYSTEME DE GESTION DES BASES DE DONNEES', null, true, '2019-07-30T08:47:02.000Z'),
  (178, 6, 'DEVEXPRESS', 'OUTIL PERMETTANT L'' AMELIORATION DES VUES WINDOWS', null, true, '2019-07-30T08:48:06.000Z'),
  (179, 6, 'TELERIK', 'OUTIL PERMETTANT L'' AMELIORATION DES VUES WINDOWS ET LA MISE EN PLACE DES ETATS DE FACTURES', null, true, '2019-07-30T08:48:43.000Z'),
  (180, 6, 'MS VISUAL STUDIO 2017 ENTERPRISE', 'IDE DE WINDOWS', null, true, '2019-07-30T08:49:25.000Z'),
  (181, 6, 'DEVOPS', 'GESTION DES PROJETS EN LIGNE', null, true, '2019-07-30T08:50:02.000Z'),
  (182, 6, 'LANGAGE PHP', 'langage de programmation coté serveur', null, true, '2019-07-30T09:06:09.000Z'),
  (183, 6, 'LANGAGE JavaScript', 'langage de programmation coté client', null, true, '2019-07-30T09:06:24.000Z'),
  (184, 6, 'LANGAGE HTML/CSS', 'langage de programmation coté client', null, true, '2019-07-30T09:06:48.000Z'),
  (185, 6, 'FRAMEWORK JQuery', 'Framework', null, true, '2019-07-30T09:07:19.000Z'),
  (186, 6, 'FRAMEWORK Bootstrap', 'Framework', null, true, '2019-07-30T09:07:51.000Z'),
  (187, 6, 'SGBD MySQL', 'Système de gestion de bases de données', null, true, '2019-07-30T09:09:29.000Z'),
  (188, 6, 'REST API', 'Communication distante', null, true, '2019-07-30T09:10:07.000Z'),
  (189, 6, 'WEB SERVICE', 'services externes', null, true, '2019-07-30T09:10:33.000Z'),
  (190, 6, 'CLOUD', 'services externes de stockage', null, true, '2019-07-30T09:12:27.000Z'),
  (191, 6, 'PHP STORM 2018.3.4', 'IDE', null, true, '2019-07-30T09:14:03.000Z'),
  (192, 6, 'NOTEPAD++', 'EDITEUR', null, true, '2019-07-30T09:14:19.000Z'),
  (193, 6, 'MS VISUAL STUDIO CODE', 'IDE WINDOWS', null, true, '2019-07-30T09:14:30.000Z'),
  (194, 6, 'XAMARIN', 'Conception applications native mutiplateforme', null, true, '2019-07-30T09:15:05.000Z'),
  (195, 6, 'ANDROID', 'Conception applications native', null, true, '2019-07-30T09:15:16.000Z'),
  (196, 6, 'LANGAGE JAVA SE', 'langage de programmation', null, true, '2019-07-30T09:15:50.000Z'),
  (197, 6, 'LANGAGE XML', 'langage de programmation', null, true, '2019-07-30T09:16:01.000Z'),
  (198, 6, 'LANGAGE XAML', 'langage de programmation', null, true, '2019-07-30T09:16:14.000Z'),
  (199, 6, 'LANGAGE C#', 'langage de programmation', null, true, '2019-07-30T09:16:34.000Z'),
  (200, 6, 'IDE ANDROID STUDIO', 'IDE', null, true, '2019-07-30T09:17:01.000Z'),
  (201, 6, 'IDE MS VISUAL STUDIO 2017 ENTERPRISE', 'IDE', null, true, '2019-07-30T09:17:18.000Z'),
  (202, 6, 'CONCEPTE AJAX', 'TECHNOLOGIE', null, true, '2019-07-30T09:19:36.000Z'),
  (203, 6, 'SQLITE', 'SGBD MOBILE', null, true, '2019-07-30T09:22:55.000Z');

insert into public.quote_module_platforms (module_id, platform) values
  (61, 'mobile'),
  (60, 'mobile'),
  (53, 'mobile'),
  (52, 'mobile'),
  (51, 'mobile'),
  (50, 'mobile'),
  (49, 'mobile'),
  (48, 'mobile'),
  (47, 'mobile'),
  (46, 'mobile'),
  (45, 'mobile'),
  (44, 'mobile'),
  (43, 'mobile'),
  (42, 'mobile'),
  (41, 'mobile'),
  (40, 'mobile'),
  (39, 'mobile'),
  (38, 'mobile'),
  (37, 'mobile'),
  (36, 'mobile'),
  (35, 'mobile'),
  (34, 'mobile'),
  (33, 'mobile'),
  (32, 'mobile'),
  (31, 'mobile'),
  (30, 'mobile'),
  (29, 'mobile'),
  (28, 'mobile'),
  (27, 'mobile'),
  (26, 'mobile'),
  (25, 'mobile'),
  (24, 'mobile'),
  (23, 'mobile'),
  (22, 'mobile'),
  (21, 'mobile'),
  (20, 'mobile'),
  (19, 'mobile'),
  (18, 'mobile'),
  (17, 'mobile'),
  (16, 'mobile'),
  (15, 'mobile'),
  (14, 'mobile'),
  (12, 'mobile'),
  (11, 'mobile'),
  (10, 'mobile'),
  (9, 'mobile'),
  (5, 'mobile'),
  (3, 'mobile'),
  (59, 'web'),
  (58, 'web'),
  (57, 'web'),
  (56, 'web'),
  (55, 'web'),
  (54, 'web'),
  (4, 'web'),
  (2, 'web'),
  (1, 'web'),
  (118, 'web'),
  (117, 'web'),
  (116, 'web'),
  (115, 'web'),
  (114, 'web'),
  (113, 'web'),
  (112, 'web'),
  (111, 'web'),
  (110, 'web'),
  (109, 'web'),
  (108, 'web'),
  (107, 'web'),
  (106, 'web'),
  (105, 'web'),
  (104, 'web'),
  (103, 'web'),
  (102, 'web'),
  (101, 'web'),
  (100, 'web'),
  (99, 'web'),
  (98, 'web'),
  (97, 'web'),
  (96, 'web'),
  (95, 'web'),
  (94, 'web'),
  (93, 'web'),
  (92, 'web'),
  (91, 'web'),
  (90, 'web'),
  (89, 'web'),
  (88, 'web'),
  (87, 'web'),
  (86, 'web'),
  (85, 'web'),
  (84, 'web'),
  (83, 'web'),
  (82, 'web'),
  (81, 'web'),
  (80, 'web'),
  (79, 'web'),
  (78, 'web'),
  (77, 'web'),
  (76, 'web'),
  (75, 'web'),
  (74, 'web'),
  (73, 'web'),
  (72, 'web'),
  (71, 'web'),
  (70, 'web'),
  (69, 'web'),
  (68, 'web'),
  (67, 'web'),
  (66, 'web'),
  (65, 'web'),
  (64, 'web'),
  (63, 'web'),
  (62, 'web'),
  (119, 'windows'),
  (120, 'windows'),
  (121, 'windows'),
  (122, 'windows'),
  (123, 'windows'),
  (124, 'windows'),
  (125, 'windows'),
  (126, 'windows'),
  (127, 'windows'),
  (128, 'windows'),
  (129, 'windows'),
  (130, 'windows'),
  (131, 'windows'),
  (132, 'windows'),
  (133, 'windows'),
  (134, 'windows'),
  (135, 'windows'),
  (136, 'windows'),
  (137, 'windows'),
  (138, 'windows'),
  (139, 'windows'),
  (140, 'windows'),
  (141, 'windows'),
  (142, 'windows'),
  (143, 'windows'),
  (144, 'windows'),
  (145, 'windows'),
  (146, 'windows'),
  (147, 'windows'),
  (148, 'windows'),
  (149, 'windows'),
  (150, 'windows'),
  (151, 'windows'),
  (152, 'windows'),
  (153, 'windows'),
  (154, 'windows'),
  (155, 'windows'),
  (156, 'windows'),
  (157, 'windows'),
  (158, 'windows'),
  (159, 'windows'),
  (160, 'windows'),
  (161, 'windows'),
  (162, 'windows'),
  (163, 'windows'),
  (164, 'windows'),
  (165, 'windows'),
  (166, 'windows'),
  (167, 'windows'),
  (168, 'windows'),
  (169, 'windows'),
  (170, 'windows'),
  (171, 'windows'),
  (172, 'windows'),
  (173, 'windows'),
  (174, 'windows'),
  (175, 'windows'),
  (176, 'windows'),
  (177, 'windows'),
  (178, 'windows'),
  (179, 'windows'),
  (180, 'windows'),
  (181, 'windows'),
  (186, 'web'),
  (185, 'web'),
  (184, 'web'),
  (183, 'web'),
  (182, 'web'),
  (187, 'web'),
  (188, 'web'),
  (189, 'web'),
  (190, 'windows'),
  (191, 'web'),
  (192, 'web'),
  (193, 'web'),
  (194, 'mobile'),
  (195, 'mobile'),
  (196, 'mobile'),
  (197, 'mobile'),
  (198, 'mobile'),
  (199, 'mobile'),
  (200, 'mobile'),
  (201, 'mobile'),
  (202, 'web'),
  (203, 'mobile');

insert into public.solution_categories (id, name, description, sort_order) overriding system value values
  (1, 'ERP (Enterprise Resource Planning)', 'Entreprise Ressource Planing (Progiciel de gestion intégré)', 0),
  (2, 'CRM (Customer Relationship Management)', 'Custom Relation Management', 1),
  (4, 'INTEGRATION', 'possibilté de commencer sur ce qui existe déjà', 2),
  (5, 'PLATE-FORME', 'Plate-forme de déploiement.', 3);

insert into public.solutions (id, category_id, title, summary, sort_order) overriding system value values
  (1, 1, 'Gestion commerciale, logistique et financière selon les processus spécifique à l’entreprise.', 'Solutions de gestion financière et matérielle.', 0),
  (2, 1, 'Gestion des achats et de la relation fournisseur.', 'Solutions de gestion commerciale.', 1),
  (3, 1, 'Gestion du stock, des inventaires et des ravitaillements.', 'Solutions de gestion logistique.', 2),
  (4, 2, 'Gestion de tout type de points de ventes((produits, service, restaurants, etc...)) et des paiements, des livraisons et de la relation client', 'Solutions de gestion des ventes.', 3),
  (6, 1, 'Gestion des ressources humaines', 'Solutions de gestion du personnel.', 4),
  (7, 1, 'Géneration des états financiers (comptabilité génerale et analytique)', 'Solutions comptable.', 5),
  (8, 4, 'Comptabilité et Finance OHADA automatiquement générée.', 'Comptabilité', 6),
  (9, 4, 'Gestion Comptable de projets et Services.', 'Comptabilité', 7),
  (10, 1, 'Gestion de la Production.', 'Solution de gestion productive.', 8),
  (11, 1, 'Gestion Electronique de Documents.', 'Solution de gestion de documents.', 9),
  (12, 2, 'Interface intuitive avec visualisation de produits', 'Solution de gestion.', 10),
  (13, 1, 'Décompte automatique des stocks lors des ventes', 'Solution de gestion.', 11),
  (14, 4, 'Intégration avec tous les équipements de caisse (lecteur codes-barres, écran tactile, monétique, imprimante à ticket) Reporting intégré', 'Solution de gestion de la caisse.', 12),
  (15, 4, 'Multi-utilisateur avec droits d’accès spécifique, Multilingue', 'Solution de gestion.', 13),
  (16, 4, 'Tableau de bord & Reporting pour décideurs', 'Solution de gestion.', 14),
  (17, 4, 'contrôle de qualité des transactions dans tous les systèmes de gestion.', 'Solution de gestion.', 15),
  (18, 4, 'Transferer automatiquement des alertes Email et SMS.', 'Solution de gestion.', 16),
  (19, 4, 'Accès en temps réel aux informations de toutes vos agences', 'Solution de gestion.', 17),
  (20, 4, 'Vue aggrégée ou détaillée de toutes les transactions.', 'Solution de gestion.', 18),
  (21, 5, 'Web', 'Déploiement sous Mozilla, Opéra, Google chrome, Microsoft Edge', 19),
  (22, 5, 'Mobile', 'Déploiement sur Android, IOS, Windows Phone', 20),
  (23, 5, 'Windows', 'Déploiement sur Windows', 21),
  (24, 2, 'Gestion des points marchands', 'Solution de gestion', 22);

select setval(pg_get_serial_sequence('public.post_categories', 'id'), coalesce((select max(id) from public.post_categories), 0) + 1, false);

select setval(pg_get_serial_sequence('public.posts', 'id'), coalesce((select max(id) from public.posts), 0) + 1, false);

select setval(pg_get_serial_sequence('public.comments', 'id'), coalesce((select max(id) from public.comments), 0) + 1, false);

select setval(pg_get_serial_sequence('public.projects', 'id'), coalesce((select max(id) from public.projects), 0) + 1, false);

select setval(pg_get_serial_sequence('public.project_images', 'id'), coalesce((select max(id) from public.project_images), 0) + 1, false);

select setval(pg_get_serial_sequence('public.media', 'id'), coalesce((select max(id) from public.media), 0) + 1, false);

select setval(pg_get_serial_sequence('public.agenda_items', 'id'), coalesce((select max(id) from public.agenda_items), 0) + 1, false);

select setval(pg_get_serial_sequence('public.ongoing_projects', 'id'), coalesce((select max(id) from public.ongoing_projects), 0) + 1, false);

select setval(pg_get_serial_sequence('public.services', 'id'), coalesce((select max(id) from public.services), 0) + 1, false);

select setval(pg_get_serial_sequence('public.quote_module_categories', 'id'), coalesce((select max(id) from public.quote_module_categories), 0) + 1, false);

select setval(pg_get_serial_sequence('public.quote_modules', 'id'), coalesce((select max(id) from public.quote_modules), 0) + 1, false);

select setval(pg_get_serial_sequence('public.solution_categories', 'id'), coalesce((select max(id) from public.solution_categories), 0) + 1, false);

select setval(pg_get_serial_sequence('public.solutions', 'id'), coalesce((select max(id) from public.solutions), 0) + 1, false);

commit;
