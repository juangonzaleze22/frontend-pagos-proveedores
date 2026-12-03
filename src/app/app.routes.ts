import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { brandingAdminGuard } from './core/guards/branding-admin.guard';
import { superadminGuard } from './core/guards/superadmin.guard';
import { organizationGuard } from './core/guards/organization.guard';
import { organizationAdminGuard } from './core/guards/organization-admin.guard';
import { subscriptionWriteGuard } from './core/guards/subscription-write.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./landing/landing').then(m => m.Landing),
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login').then(m => m.Login)
  },
  {
    path: 'change-password',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./settings/change-password/change-password').then(m => m.ChangePassword)
  },
  {
    path: 'platform',
    loadComponent: () =>
      import('./platform/platform-layout/platform-layout').then(m => m.PlatformLayout),
    canActivate: [authGuard, superadminGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./platform/dashboard/dashboard').then(m => m.PlatformDashboard)
      },
      {
        path: 'organizations',
        loadComponent: () =>
          import('./platform/organization-list/organization-list').then(m => m.OrganizationList)
      },
      {
        path: 'subscriptions',
        loadComponent: () =>
          import('./platform/subscriptions/subscriptions').then(m => m.Subscriptions)
      },
      {
        path: 'organizations/:id',
        loadComponent: () =>
          import('./platform/organization-detail/organization-detail').then(m => m.OrganizationDetail)
      },
      {
        path: 'settings/branding',
        loadComponent: () =>
          import('./settings/branding/branding-settings').then(m => m.BrandingSettings)
      },
      {
        path: 'settings/security',
        loadComponent: () =>
          import('./platform/security/security-settings').then(m => m.SecuritySettings)
      }
    ]
  },
  {
    path: '',
    loadComponent: () => import('./shared/components/layout/main-layout/main-layout').then(m => m.MainLayout),
    canActivate: [authGuard, organizationGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./supervisor-dashboard/supervisor-dashboard').then(m => m.SupervisorDashboard)
      },
      {
        path: 'payments/register',
        loadComponent: () => import('./register-payment/register-payment').then(m => m.RegisterPayment),
        canActivate: [subscriptionWriteGuard]
      },
      {
        path: 'payments/verify',
        loadComponent: () => import('./payment-verification/payment-verification').then(m => m.PaymentVerification),
        canActivate: [subscriptionWriteGuard]
      },
      {
        path: 'providers/register',
        loadComponent: () => import('./register-provider/register-provider').then(m => m.RegisterProvider),
        canActivate: [subscriptionWriteGuard]
      },
      {
        path: 'providers/locate',
        loadComponent: () => import('./locate-provider/locate-provider').then(m => m.LocateProvider)
      },
      {
        path: 'providers/list',
        loadComponent: () => import('./supplier-list/supplier-list').then(m => m.SupplierList)
      },
      {
        path: 'reports/detailed',
        loadComponent: () => import('./payment-report/payment-report').then(m => m.PaymentReport)
      },
      {
        path: 'cashier-close',
        loadComponent: () => import('./cashier-close/cashier-close').then(m => m.CashierClose),
        canActivate: [subscriptionWriteGuard]
      },
      {
        path: 'settings/branding',
        loadComponent: () => import('./settings/branding/branding-settings').then(m => m.BrandingSettings),
        canActivate: [brandingAdminGuard]
      },
      {
        path: 'settings/users',
        loadComponent: () => import('./settings/users/users-settings').then(m => m.UsersSettings),
        canActivate: [organizationAdminGuard]
      },
      {
        path: 'settings/subscription',
        loadComponent: () =>
          import('./settings/subscription/subscription-settings').then(m => m.SubscriptionSettings),
        canActivate: [organizationAdminGuard]
      },
      {
        path: 'payments/:id',
        loadComponent: () => import('./payment-detail/payment-detail').then(m => m.PaymentDetail)
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
