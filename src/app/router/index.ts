import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('@/pages/HomePage/HomePage.vue') },
    { path: '/analytics', name: 'analytics', component: () => import('@/pages/AnalyticsPage/AnalyticsPage.vue') },
    { path: '/history', name: 'history', component: () => import('@/pages/HistoryPage/HistoryPage.vue') },
    { path: '/insights', name: 'insights', component: () => import('@/pages/InsightsPage/InsightsPage.vue') },
    { path: '/settings', name: 'settings', component: () => import('@/pages/SettingsPage/SettingsPage.vue') },
  ],
})

export default router
