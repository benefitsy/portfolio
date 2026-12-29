// Contenu initial du portfolio (issu du cahier des charges). Modifiable ensuite depuis l'espace admin.

export const DEFAULT_PROFILE = {
  fullName: 'RANDRIANTINA Benefitsy Andréo',
  title: 'Développeur Full-Stack',
  quote: 'Je n’ai pas échoué, j’ai juste trouvé 10 000 façons qui ne fonctionnent pas.',
  bio: 'Jeune passionné de programmation, dynamique, curieux et motivé à relever de nouveaux défis.',
  address: 'Soaniera, Fianarantsoa, Madagascar',
  phone: '+261 34 13 991 60',
  email: 'randriantinaandreo@gmail.com'
}

const skill = (category, name, level, displayOrder) => ({ category, name, level, displayOrder })

export const SKILLS = [
  skill('FRONTEND', 'React.js', 85, 0),
  skill('FRONTEND', 'JavaScript', 88, 1),
  skill('FRONTEND', 'Bootstrap', 90, 2),
  skill('FRONTEND', 'AngularJS', 65, 3),
  skill('FRONTEND', 'jQuery', 70, 4),
  skill('BACKEND', 'Java', 85, 0),
  skill('BACKEND', 'Spring Boot', 80, 1),
  skill('BACKEND', 'Node.js', 75, 2),
  skill('BACKEND', 'Express.js', 75, 3),
  skill('BACKEND', 'Laravel', 70, 4),
  skill('DATABASE', 'PostgreSQL', 80, 0),
  skill('DATABASE', 'MySQL', 82, 1),
  skill('TOOLS', 'API REST', 85, 0),
  skill('TOOLS', 'Git / GitHub', 88, 1),
  skill('TOOLS', 'Visual Paradigm', 72, 2)
]

export const EXPERIENCES = [
  {
    role: 'Stagiaire Développeur',
    company: 'Maison Familiale Rurale (M.F.R) Atsinanana',
    startDate: '2024-06-18',
    endDate: '2024-08-18',
    description: 'Conception et réalisation d’une application de gestion de formation avec Java Swing.',
    tags: 'Java Swing,Gestion de formation'
  }
]

export const EDUCATIONS = [
  { period: '2024 - 2025', title: 'Troisième année Licence Professionnelle', school: 'EMIT - Université de Fianarantsoa' },
  { period: '2023 - 2024', title: 'Deuxième année Licence Professionnelle', school: 'EMIT - Université de Fianarantsoa' },
  { period: '2022 - 2023', title: 'Première année Licence Professionnelle', school: 'EMIT - Université de Fianarantsoa' },
  { period: '2021 - 2022', title: 'Baccalauréat Série Scientifique', school: 'Lycée Manara-Mpenitra Fanandrana' }
]

export const PROJECTS = [
  {
    title: 'Vente à Pharmacie',
    subtitle: 'Plateforme web',
    description: 'Plateforme web dynamique d’achat et vente de produits pharmaceutiques.',
    stack: 'React.js,Spring Boot,PostgreSQL',
    features: 'Authentification sécurisée,Gestion des produits,Gestion des catégories,Gestion des commandes,Gestion des clients,Tableau de bord',
    displayOrder: 0
  },
  {
    title: 'Gestion de Pharmacie',
    subtitle: 'Application web',
    description: 'Application web de gestion de pharmacie.',
    stack: 'Laravel,MySQL',
    features: 'Gestion des médicaments,Gestion du stock,Gestion des ventes,Gestion des utilisateurs',
    displayOrder: 1
  },
  {
    title: 'Vente Mobile',
    subtitle: 'Application desktop',
    description: 'Application desktop de gestion de vente d’appareils mobiles.',
    stack: 'Java Swing,MySQL',
    features: 'Gestion des appareils,Gestion du stock,Gestion des ventes,Gestion des clients',
    displayOrder: 2
  },
  {
    title: 'Gestion Formation',
    subtitle: 'Application web',
    description: 'Application web de gestion de formation.',
    stack: 'React.js,Node.js,Express.js,MySQL',
    features: 'Gestion des étudiants,Gestion des formations,Gestion des inscriptions,Gestion des utilisateurs',
    displayOrder: 3
  }
]
