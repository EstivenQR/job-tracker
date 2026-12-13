import { Routes } from '@angular/router';
import { Board } from './components/board/board';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: '', component: Board, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
