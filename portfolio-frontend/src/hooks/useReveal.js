import { useEffect, useRef } from 'react'

/**
 * useReveal — Système d'animation au scroll robuste pour React 18 + Vite.
 *
 * ARCHITECTURE
 * ─────────────
 * Deux observers travaillent en tandem dans le container référencé :
 *
 *   1. IntersectionObserver  → déclenche l'animation quand un élément entre dans le viewport.
 *   2. MutationObserver      → surveille le sous-arbre DOM et observe automatiquement tout
 *                              nouvel élément [data-reveal] ajouté après le montage initial.
 *                              C'est ce qui règle le problème des données chargées via API :
 *                              React recrée le DOM après setState et le MutationObserver
 *                              détecte immédiatement les nouveaux nœuds, sans re-exécuter
 *                              le useEffect ni dépendre d'une liste de dépendances.
 *
 * Un WeakSet mémorise les éléments déjà observés pour éviter tout double-observe.
 * Les deux observers sont déconnectés proprement au démontage du composant (pas de fuite).
 *
 * UTILISATION
 * ────────────
 * const ref = useReveal()
 * return <div ref={ref}>...</div>
 *
 * Sur les éléments à animer, utilisez l'attribut data-reveal (variantes disponibles) :
 *
 *   data-reveal="up"       → slide-up  + fade  (défaut)
 *   data-reveal="down"     → slide-down + fade
 *   data-reveal="left"     → slide depuis la gauche
 *   data-reveal="right"    → slide depuis la droite
 *   data-reveal="scale"    → zoom-in + fade
 *   data-reveal="fade"     → fade seul (discret)
 *
 * Exemple :
 *   <div data-reveal="up">...</div>
 *   <div data-reveal="left">...</div>
 *
 * COMPATIBILITÉ ASCENDANTE
 * ─────────────────────────
 * La classe .reveal (ancien système) fonctionne toujours — elle est automatiquement
 * traitée comme data-reveal="up". Aucun composant existant ne casse.
 *
 * STAGGER AUTOMATIQUE
 * ────────────────────
 * Au sein d'un même parent direct, les éléments enfants consécutifs portant
 * data-reveal reçoivent automatiquement un délai croissant (--reveal-delay)
 * pour un effet en cascade sans configuration supplémentaire.
 */
export default function useReveal() {
  const containerRef = useRef(null)

  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    // WeakSet : référence faible → pas de fuite mémoire, GC peut collecter les nœuds détachés.
    const observed = new WeakSet()

    // ─── IntersectionObserver ───────────────────────────────────────────────
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target

          // Déclenchement de l'animation via la classe is-visible.
          el.classList.add('is-visible')

          // On arrête d'observer cet élément : l'animation ne se répète pas.
          intersectionObserver.unobserve(el)
        })
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -48px 0px'
      }
    )

    // ─── Fonction d'observation d'un élément ────────────────────────────────
    /**
     * Attache l'IntersectionObserver à un élément révélable.
     * Calcule le stagger automatique en comptant les frères précédents.
     * Ne fait rien si l'élément est déjà observé ou déjà visible.
     */
    function observeElement(el) {
      // Déjà observé ou déjà animé → on skip.
      if (observed.has(el) || el.classList.contains('is-visible')) return

      observed.add(el)

      // Stagger : index parmi les frères [data-reveal] ou .reveal du même parent.
      const parent = el.parentElement
      if (parent) {
        const siblings = Array.from(
          parent.querySelectorAll(':scope > [data-reveal], :scope > .reveal')
        )
        const index = siblings.indexOf(el)
        if (index > 0) {
          el.style.setProperty('--reveal-delay', `${Math.min(index, 6) * 80}ms`)
        }
      }

      intersectionObserver.observe(el)
    }

    // ─── Scan initial du container ───────────────────────────────────────────
    // Observe tous les éléments [data-reveal] et .reveal déjà présents dans le DOM.
    // Au premier rendu avec des données statiques (ex : Accueil), ils sont déjà là.
    function scanAndObserve() {
      root.querySelectorAll('[data-reveal], .reveal').forEach(observeElement)
    }

    scanAndObserve()

    // ─── MutationObserver ────────────────────────────────────────────────────
    // Surveille tout ajout de nœud dans le sous-arbre du container.
    // Quand React met à jour le DOM après un setState (données API chargées),
    // le MutationObserver détecte les nouveaux éléments et les attache immédiatement.
    const mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type !== 'childList') continue

        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return

          // Le nœud lui-même est peut-être un élément révélable.
          if (node.matches('[data-reveal], .reveal')) {
            observeElement(node)
          }

          // Ses descendants aussi (ex : React rend une liste d'éléments d'un coup).
          node.querySelectorAll('[data-reveal], .reveal').forEach(observeElement)
        })
      }
    })

    mutationObserver.observe(root, {
      childList: true,   // surveille les ajouts/suppressions d'enfants directs
      subtree: true      // descend dans tout le sous-arbre
    })

    // ─── Nettoyage ───────────────────────────────────────────────────────────
    return () => {
      intersectionObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, []) // Tableau vide volontaire : les deux observers gèrent eux-mêmes les changements de DOM.

  return containerRef
}
