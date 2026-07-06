import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
  {
    path: '/app',
    name: 'editor',
    component: () => import('@/views/EditorView.vue'),
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
  },
  {
    path: '/documents',
    name: 'documents',
    component: () => import('@/views/DocumentsView.vue'),
  },
  {
    path: '/recurring',
    name: 'recurring',
    component: () => import('@/views/RecurringView.vue'),
  },
  {
    path: '/pricing',
    name: 'pricing',
    component: () => import('@/views/PricingView.vue'),
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
  },
  {
    path: '/i/:token',
    name: 'public-invoice',
    component: () => import('@/views/PublicInvoiceView.vue'),
    meta: { public: true },
  },
  {
    path: '/legal/:doc',
    name: 'legal',
    component: () => import('@/views/LegalView.vue'),
  },
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});
