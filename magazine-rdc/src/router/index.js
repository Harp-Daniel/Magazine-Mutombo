import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout from '../public/layout/PublicLayout.vue'
import AdminLayout from '../admin/layout/AdminLayout.vue'
import Home from '../public/pages/Home.vue'

const routes = [
  {
    path: '/',
    component: PublicLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: Home
      },
      {
        path: 'articles',
        name: 'Articles',
        component: () => import('../public/pages/Articles.vue')
      },
      {
        path: 'articles/:id',
        name: 'ArticleDetail',
        component: () => import('../public/pages/ArticleDetail.vue')
      },
      {
        path: 'projets',
        name: 'Projects',
        component: () => import('../public/pages/Projects.vue')
      },
      {
        path: 'projets/:id',
        name: 'ProjectDetail',
        component: () => import('../public/pages/ProjectDetail.vue')
      },
      {
        path: 'interviews',
        name: 'Interviews',
        component: () => import('../public/pages/Interviews.vue')
      },
      {
        path: 'interviews/:id',
        name: 'InterviewDetail',
        component: () => import('../public/pages/InterviewDetail.vue')
      },
      {
        path: 'a-propos',
        name: 'About',
        component: () => import('../public/pages/About.vue')
      },
      {
        path: 'equipe',
        name: 'Team',
        component: () => import('../public/pages/Team.vue')
      },
      {
        path: 'contact',
        name: 'Contact',
        component: () => import('../public/pages/Contact.vue')
      },
      {
        path: 'confidentialite',
        name: 'Privacy',
        component: () => import('../public/pages/Privacy.vue')
      },
      {
        path: 'conditions',
        name: 'Terms',
        component: () => import('../public/pages/Terms.vue')
      }
    ]
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('../admin/pages/Login.vue')
  },
  {
    path: '/admin',
    component: AdminLayout,
    children: [
      {
        path: '',
        name: 'AdminDashboard',
        component: () => import('../admin/pages/Dashboard.vue')
      },
      {
        path: 'dashboard',
        redirect: '/admin'
      },
      {
        path: 'articles',
        name: 'AdminArticles',
        component: () => import('../admin/pages/Articles.vue')
      },
      {
        path: 'articles/nouveau',
        name: 'AdminCreateArticle',
        component: () => import('../admin/pages/CreateEditArticle.vue')
      },
      {
        path: 'articles/modifier/:id',
        name: 'AdminEditArticle',
        component: () => import('../admin/pages/CreateEditArticle.vue')
      },
      {
        path: 'projects',
        name: 'AdminProjects',
        component: () => import('../admin/pages/Projects.vue')
      },
      {
        path: 'projects/nouveau',
        name: 'AdminCreateProject',
        component: () => import('../admin/pages/CreateEditProject.vue')
      },
      {
        path: 'projects/modifier/:id',
        name: 'AdminEditProject',
        component: () => import('../admin/pages/CreateEditProject.vue')
      },
      {
        path: 'interviews',
        name: 'AdminInterviews',
        component: () => import('../admin/pages/Interviews.vue')
      },
      {
        path: 'interviews/nouveau',
        name: 'AdminCreateInterview',
        component: () => import('../admin/pages/CreateEditInterview.vue')
      },
      {
        path: 'interviews/modifier/:id',
        name: 'AdminEditInterview',
        component: () => import('../admin/pages/CreateEditInterview.vue')
      },
      {
        path: 'team',
        name: 'AdminTeam',
        component: () => import('../admin/pages/Team.vue')
      },
      {
        path: 'team/nouveau',
        name: 'AdminCreateTeam',
        component: () => import('../admin/pages/CreateEditTeam.vue')
      },
      {
        path: 'team/modifier/:id',
        name: 'AdminEditTeam',
        component: () => import('../admin/pages/CreateEditTeam.vue')
      },
      {
        path: 'subscribers',
        name: 'AdminSubscribers',
        component: () => import('../admin/pages/Subscribers.vue')
      },
      {
        path: 'newsletter/composer',
        name: 'AdminComposeNewsletter',
        component: () => import('../admin/pages/ComposeNewsletterPage.vue')
      },
      {
        path: 'settings',
        name: 'AdminSettings',
        component: () => import('../admin/pages/Settings.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
