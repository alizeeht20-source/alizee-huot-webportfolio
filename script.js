// script.js

/* 
IIFE (Immediately Invoked Function Expression)
Les parenthèses () => { ... })() créent une fonction qui s'exécute immédiatement.
Ça permet d'isoler le code (les variables ne fuient pas dans le scope global)
*/
(() => {
  "use strict";  // Mode strict : détecte plus d'erreurs et empêche certaines mauvaises pratiques

  /* 
  FONCTIONS UTILITAIRES (raccourcis)
  */
  
  /* 
  $ = raccourci pour querySelector (sélectionne 1 élément)
  Exemple : $(".logo") au lieu de document.querySelector(".logo")
  */
  const $ = (sel, root = document) => root.querySelector(sel);
  
  /* 
  $$ = raccourci pour querySelectorAll (sélectionne TOUS les éléments)
  Array.from() transforme la NodeList en vrai tableau pour utiliser .forEach(), .map(), etc.
  Ex : $$(".card") au lieu de document.querySelectorAll(".card")
  */
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* 
  ANIMATIONS AU SCROLL (Reveal on scroll)
  Fait apparaître les éléments progressivement quand on scroll
  */
  
  // Récupère tous les éléments qui ont data-animate ou data-stagger
  const animated = $$("[data-animate], [data-stagger]");
  
  /* 
  IntersectionObserver = API qui détecte quand un élément entre dans la fenêtre visible
  Plus performant que d'écouter l'événement scroll
  */
  const io = new IntersectionObserver(
    (entries) => {  // entries = liste des éléments observés
      entries.forEach((e) => {
        // Si l'élément n'est pas visible, on sort de la fonction
        if (!e.isIntersecting) return;
        
        // Ajoute la classe "in" pour déclencher l'animation CSS
        e.target.classList.add("in");
        
        // Arrête d'observer cet élément (l'animation ne se joue qu'une fois)
        io.unobserve(e.target);
      });
    },
    { threshold: 0.1 }  // threshold = seuil (déclenche quand 10% de l'élément est visible)
  );
  
  // Lance l'observation de chaque élément animé
  animated.forEach((el) => io.observe(el));

  /* 
  EFFET DE CASCADE (Stagger)
  Fait apparaître les enfants avec un léger décalage
  */
  
  // Pour chaque conteneur qui a data-stagger
  $$("[data-stagger]").forEach((wrap) => {
    // Trouve tous les enfants animés
    const kids = $$("[data-animate]", wrap);
    
    // Donne un délai différent à chaque enfant (0ms, 120ms, 240ms, etc.)
    kids.forEach((k, i) => 
      k.style.setProperty("--d", `${i * 120}ms`)  // setProperty = définit une variable CSS
    );
  });

  /* 
  ACCORDÉON ÉDUCATION (ouvrir/fermer les cartes)
  */
  
  const cards = $$(".edu-card");
  
  cards.forEach((card) => {
    // Récupère les éléments de cette carte
    const trigger = $(".edu-trigger", card);  // Le bouton
    const panel = $(".edu-panel", card);      // Le panneau qui se déplie
    const icon = $(".edu-icon i", card);      // L'icône +/-

    // Si un des éléments n'existe pas, on passe à la carte suivante
    if (!trigger || !panel) return;

    /* 
    Fonction qui ouvre ou ferme la carte
    open = true → ouvre, open = false → ferme
    */
    const setOpen = (open) => {
      // Met à jour l'attribut aria-expanded pour l'accessibilité
      trigger.setAttribute("aria-expanded", String(open));
      
      // Ajoute/enlève la classe "open" sur la carte
      card.classList.toggle("open", open);  // toggle = ajoute si open=true, enlève si false

      if (open) {
        // Ouvre : définit la hauteur max = hauteur réelle du contenu
        panel.style.maxHeight = panel.scrollHeight + "px";
        
        // Change l'icône + en -
        if (icon) icon.className = "fa-solid fa-minus";
      } else {
        // Ferme : hauteur = 0 (cache le contenu)
        panel.style.maxHeight = "0px";
        
        // Change l'icône - en +
        if (icon) icon.className = "fa-solid fa-plus";
      }
    };

    // Initialise l'état de la carte au chargement de la page
    const expanded = trigger.getAttribute("aria-expanded") === "true";
    setOpen(expanded);

    /* 
    Écoute le clic sur le bouton
    addEventListener = "quand on clique, exécute cette fonction"
    */
    trigger.addEventListener("click", () => {
      // Vérifie si la carte est actuellement ouverte
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      
      // Inverse l'état : si ouvert → ferme, si fermé → ouvre
      setOpen(!isOpen);  // ! = inverse (true devient false, false devient true)
    });

    /* 
    Recalcule la hauteur si on redimensionne la fenêtre
    (sinon le panneau peut déborder sur mobile)
    */
    window.addEventListener("resize", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      // Si ouvert, recalcule la hauteur
      if (isOpen) panel.style.maxHeight = panel.scrollHeight + "px";
    });
  });

  /* 
  SCROLL SPY (détecte quelle section est visible)
  Met en surbrillance le lien de navigation correspondant
  */
  
  // Récupère tous les liens de navigation qui pointent vers une ancre (#home, #education, etc.)
  const navLinks = $$("header nav a[href^='#']");  // ^= signifie "commence par"
  
  /* 
  Pour chaque lien, récupère la section correspondante
  .map() transforme chaque lien en section
  .filter(Boolean) enlève les null (au cas où une section n'existe pas)
  */
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  // Observer qui détecte quelle section est visible
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        
        // Pour chaque lien de nav, vérifie si son href correspond à la section visible
        navLinks.forEach((a) =>
          a.classList.toggle(
            "active", 
            a.getAttribute("href") === `#${e.target.id}`  // Backticks ` pour interpolation
          )
        );
      });
    },
    { 
      /* 
      rootMargin = marge imaginaire autour de la fenêtre
      "-45% 0px -50% 0px" = réduit la zone de détection (haut, droite, bas, gauche)
      Permet de détecter la section "au milieu" de l'écran
      */
      rootMargin: "-45% 0px -50% 0px", 
      threshold: 0.01  // Déclenche dès que 1% de la section est dans la zone
    }
  );

  // Lance l'observation de chaque section
  sections.forEach((s) => spy.observe(s));

  /* 
  SMOOTH SCROLL (scroll fluide vers les sections)
  Gère le clic sur les liens de navigation
  */
  
  const header = $("header");
  
  // Fonction qui retourne la hauteur du header (pour compenser le décalage)
  const getHeaderH = () => (header ? header.offsetHeight : 0);

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();  // Empêche le comportement par défaut (saut brutal vers l'ancre)
      
      // Récupère la section ciblée par le lien
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;  // Si la section n'existe pas, on sort

      /* 
      Calcul de la position de scroll :
      - window.pageYOffset = position actuelle du scroll
      - target.getBoundingClientRect().top = distance entre le haut de la fenêtre et la section
      - getHeaderH() = hauteur du header
      - 20 = petit espace supplémentaire
      */
      const top =
        window.pageYOffset + target.getBoundingClientRect().top - getHeaderH() - 20;

      // Scroll fluide vers la position calculée
      window.scrollTo({ 
        top,                    // Position de destination
        behavior: "smooth"      // Animation fluide du scroll
      });
      
      // Met à jour l'URL dans la barre d'adresse (sans recharger la page)
      history.pushState(null, "", link.getAttribute("href"));
    });
  });

  /* 
  FORMULAIRE DE CONTACT (gestion de l'envoi)
  Version démo qui affiche juste une alerte
  */
  
  const form = $(".contact-form");
  
  if (form) {  // Vérifie que le formulaire existe
    form.addEventListener("submit", (e) => {
      e.preventDefault();  // Empêche l'envoi réel du formulaire (rechargement de page)
      
      // Affiche une popup
      alert("This is a demo form.");
      
      /* 
      Pour vrai formulaire -> Récupérer les valeurs des champs, les envoyer à un serveur, afficher un message de confirmation
      */
    });
  }

})();  // Fin de l'IIFE - tout ce code s'exécute immédiatement au chargement de la page