import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, AuthUser } from '../core/services/auth';

export const authGuard: CanActivateFn = () => {
    const auth = inject(Auth);
    const router = inject(Router);
    return auth.isAuthenticated() || router.createUrlTree(['/login']);
};

export const roleGuard = (roles: AuthUser['role'][]): CanActivateFn => {
    return () => {
        const auth = inject(Auth);
        const router = inject(Router);
        const role = auth.currentUser()?.role;
        return role && roles.includes(role)
            ? true
            : router.createUrlTree(['/login']);
    };
};
